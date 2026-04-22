import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const FILTER_OPTIONS = [
  { key: '1h', label: 'Última hora' },
  { key: '24h', label: '24 horas' },
  { key: '7d', label: '7 dias' },
];

function generateLabels(filter) {
  const now = new Date();
  if (filter === '1h') {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getTime() - (11 - i) * 5 * 60 * 1000);
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    });
  }
  if (filter === '24h') {
    return Array.from({ length: 24 }, (_, i) => {
      const d = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    });
  }
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  });
}

function sliceData(historico, filter) {
  if (!historico || historico.length === 0) return [];
  if (filter === '1h') return historico.slice(-12);
  if (filter === '24h') return historico.slice(-24);
  return historico.slice(-7);
}

export default function ModalGraficoHistorico({
  historico_temperatura = [],
  intervalo_filtro = '24h',
  dispositivo_nome = 'Sensor Desconhecido',
  onClose,
  isOpen = true,
}) {
  const [activeFilter, setActiveFilter] = useState(intervalo_filtro);
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  const buildChart = useCallback(
    (filter) => {
      const labels = generateLabels(filter);
      const valores = sliceData(historico_temperatura, filter);
      const padded = labels.map((_, i) => {
        const offset = labels.length - valores.length;
        const idx = i - offset;
        return idx >= 0 && valores[idx] !== undefined ? valores[idx] : null;
      });
      setChartData({
        labels,
        datasets: [
          {
            label: 'Temperatura (°C)',
            data: padded,
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37,99,235,0.10)',
            pointBackgroundColor: '#2563eb',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2.5,
            tension: 0.42,
            fill: true,
            spanGaps: true,
          },
        ],
      });
    },
    [historico_temperatura]
  );

  useEffect(() => {
    buildChart(activeFilter);
  }, [activeFilter, buildChart]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 500, easing: 'easeInOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        titleColor: '#1e293b',
        bodyColor: '#2563eb',
        borderColor: 'rgba(37,99,235,0.18)',
        borderWidth: 1,
        titleFont: { family: 'Plus Jakarta Sans', weight: 'bold', size: 12 },
        bodyFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y !== null ? ctx.parsed.y.toFixed(1) + ' °C' : 'N/A'}`,
          title: (items) => `Horário: ${items[0].label}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(100,116,139,0.10)', drawBorder: false },
        ticks: {
          color: '#64748b',
          font: { family: 'Plus Jakarta Sans', size: 11 },
          maxRotation: 35,
          minRotation: 0,
          maxTicksLimit: 8,
        },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(100,116,139,0.10)', drawBorder: false },
        ticks: {
          color: '#2563eb',
          font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' },
          callback: (val) => `${val}°C`,
          stepSize: 5,
        },
        border: { display: false },
        title: {
          display: true,
          text: 'Temperatura (°C)',
          color: '#2563eb',
          font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' },
          padding: { bottom: 8 },
        },
      },
    },
  };

  const CloseIcon = Icons?.X || Icons.HelpCircle;
  const ThermoIcon = Icons?.Thermometer || Icons.Activity;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
          aria-modal="true"
          role="dialog"
          aria-label={`Gráfico histórico de temperatura — ${dispositivo_nome}`}
        >
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            key="modal-panel"
            initial={{ opacity: 0, y: -28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-xl bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/60 p-8 flex flex-col gap-6"
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-50/80 via-white/60 to-slate-50/80 pointer-events-none" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-[14px] bg-blue-600/10 border border-blue-200/60">
                  <ThermoIcon size={20} className="text-blue-600" strokeWidth={2} />
                </div>
                <div>
                  <h2 className="font-jakarta text-lg font-bold text-slate-800 leading-tight tracking-tight">
                    Histórico de Temperatura
                  </h2>
                  <p className="font-jakarta text-sm text-slate-500 mt-0.5 font-medium">
                    {dispositivo_nome}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-9 h-9 rounded-[10px] text-slate-400 hover:text-slate-700 hover:bg-slate-100/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/50 shrink-0"
                aria-label="Fechar modal"
              >
                <CloseIcon size={18} strokeWidth={2.2} />
              </button>
            </div>

            <div className="relative flex items-center gap-2 flex-wrap">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setActiveFilter(opt.key)}
                  className={`relative px-4 py-1.5 rounded-full font-jakarta text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/40 border ${
                    activeFilter === opt.key
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white/70 text-slate-500 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                  }`}
                  aria-pressed={activeFilter === opt.key}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative w-full" style={undefined}>
              <div className="w-full h-56 md:h-64">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div className="relative flex items-center gap-2 pt-2 border-t border-slate-100/80">
              <span className="inline-block w-3 h-3 rounded-full bg-blue-600 shrink-0" />
              <span className="font-jakarta text-xs text-slate-400 font-medium">
                Valores em °C · Eixo Y em azul · Dados do sensor em tempo real
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
