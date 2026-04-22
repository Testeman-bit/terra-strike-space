import { useState, useEffect, useCallback } from 'react';
import { faker } from '@faker-js/faker';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const generateHistoryData = () =>
  Array.from({ length: 12 }, (_, i) => ({
    hora: `${String(i * 2).padStart(2, '0')}:00`,
    temp: parseFloat((faker.number.float({ min: 18, max: 32, fractionDigits: 1 })).toFixed(1)),
  }));

const generateDevices = () =>
  Array.from({ length: faker.number.int({ min: 4, max: 8 }) }, (_, i) => ({
    id: faker.string.uuid(),
    nome: `Sensor ${['Sala A', 'Sala B', 'Corredor', 'Recepção', 'Laboratório', 'Arquivo', 'Servidor', 'Depósito'][i % 8]}`,
    localizacao: faker.helpers.arrayElement(['Andar 1', 'Andar 2', 'Térreo', 'Subsolo']),
    status: faker.helpers.weightedArrayElement([{ weight: 7, value: 'online' }, { weight: 3, value: 'offline' }]),
    temperatura: parseFloat((faker.number.float({ min: 16, max: 35, fractionDigits: 1 })).toFixed(1)),
    ultimaAtualizacao: faker.date.recent({ days: 0.1 }),
    historico: generateHistoryData(),
  }));

const formatRelativeTime = (date) => {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return `há ${diff}s`;
  if (diff < 3600) return `há ${Math.floor(diff / 60)}min`;
  return `há ${Math.floor(diff / 3600)}h`;
};

const getTempColor = (temp) => {
  if (temp <= 20) return 'text-sky-500';
  if (temp <= 26) return 'text-blue-600';
  if (temp <= 30) return 'text-amber-500';
  return 'text-red-500';
};

const getTempBadge = (temp) => {
  if (temp <= 20) return { label: 'Baixa', bg: 'bg-sky-50 text-sky-600 border-sky-200' };
  if (temp <= 26) return { label: 'Normal', bg: 'bg-emerald-50 text-emerald-600 border-emerald-200' };
  if (temp <= 30) return { label: 'Alta', bg: 'bg-amber-50 text-amber-600 border-amber-200' };
  return { label: 'Crítica', bg: 'bg-red-50 text-red-600 border-red-200' };
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl px-4 py-3 shadow-lg">
        <p className="text-xs font-semibold text-slate-400 mb-1">{label}</p>
        <p className="text-lg font-bold text-blue-600">{payload[0].value}°C</p>
      </div>
    );
  }
  return null;
};

const HistoricoModal = ({ dispositivo, onClose }) => {
  const minTemp = Math.min(...dispositivo.historico.map((d) => d.temp));
  const maxTemp = Math.max(...dispositivo.historico.map((d) => d.temp));
  const avgTemp = (dispositivo.historico.reduce((a, b) => a + b.temp, 0) / dispositivo.historico.length).toFixed(1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" />
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-[20px] shadow-2xl border border-white/60 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-6 flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-xs font-semibold uppercase tracking-widest mb-1">Histórico de Temperatura</p>
              <h2 className="text-white text-xl font-bold">{dispositivo.nome}</h2>
              <p className="text-blue-200 text-sm mt-0.5">{dispositivo.localizacao}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Fechar modal"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 flex items-center justify-center text-white"
            >
              <Icons.X size={16} />
            </button>
          </div>

          <div className="px-8 py-6">
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Mínima', value: `${minTemp}°C`, icon: 'TrendingDown', color: 'text-sky-600', bg: 'bg-sky-50 border-sky-100' },
                { label: 'Média', value: `${avgTemp}°C`, icon: 'Activity', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
                { label: 'Máxima', value: `${maxTemp}°C`, icon: 'TrendingUp', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
              ].map((stat) => {
                const StatIcon = Icons?.[stat.icon] || Icons.HelpCircle;
                return (
                  <div key={stat.label} className={`rounded-2xl border p-4 ${stat.bg} text-center`}>
                    <StatIcon size={18} className={`${stat.color} mx-auto mb-2`} />
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{stat.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dispositivo.historico} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="hora" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ fill: '#2563eb', r: 3, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#2563eb', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="text-xs text-slate-400 text-center mt-4">Últimas 24 horas — atualizado em tempo real</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DeviceCard = ({ dispositivo, index, onVerHistorico }) => {
  const isOnline = dispositivo.status === 'online';
  const badge = getTempBadge(dispositivo.temperatura);
  const StatusIcon = isOnline ? Icons.Wifi : Icons.WifiOff;
  const ThermometerIcon = Icons?.Thermometer || Icons.Activity;
  const ClockIcon = Icons?.Clock || Icons.Activity;
  const MapPinIcon = Icons?.MapPin || Icons.Activity;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -3, transition: { duration: 0.2, ease: 'easeOut' } }}
      className="group bg-white rounded-[20px] shadow-md hover:shadow-xl border border-slate-100/80 p-6 flex flex-col gap-5 transition-shadow duration-350"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <ThermometerIcon size={15} className="text-blue-400 shrink-0" />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest truncate">Dispositivo</p>
          </div>
          <h3 className="text-base font-bold text-slate-800 leading-snug truncate">{dispositivo.nome}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            <MapPinIcon size={12} className="text-slate-400 shrink-0" />
            <p className="text-xs text-slate-400 font-medium">{dispositivo.localizacao}</p>
          </div>
        </div>

        <div
          title={isOnline ? 'Dispositivo online e transmitindo' : 'Dispositivo offline — sem sinal'}
          aria-label={`Status: ${isOnline ? 'online' : 'offline'}`}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold shrink-0 ${
            isOnline
              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
              : 'bg-red-50 text-red-500 border-red-200'
          }`}
        >
          <StatusIcon size={12} />
          <span>{isOnline ? 'Online' : 'Offline'}</span>
          {isOnline && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 py-4 px-5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-100">
        <div>
          <p className="text-xs text-slate-400 font-semibold mb-1">Temperatura Atual</p>
          <div className="flex items-baseline gap-1">
            <span className={`text-4xl font-bold tracking-tight ${getTempColor(dispositivo.temperatura)}`}>
              {dispositivo.temperatura}
            </span>
            <span className="text-lg font-semibold text-slate-400">°C</span>
          </div>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${badge.bg}`}>
          {badge.label}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <ClockIcon size={13} className="text-slate-400 shrink-0" />
          <span className="text-xs text-slate-400">
            Atualizado {formatRelativeTime(dispositivo.ultimaAtualizacao)}
          </span>
        </div>

        <button
          onClick={() => onVerHistorico(dispositivo)}
          aria-label={`Ver histórico de temperatura de ${dispositivo.nome}`}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-blue-200"
        >
          <Icons.BarChart2 size={13} />
          Ver Histórico
        </button>
      </div>
    </motion.div>
  );
};

function DashboardBoard({ dispositivos: dispositivosProp }) {
  const [dispositivos, setDispositivos] = useState(() =>
    dispositivosProp && dispositivosProp.length > 0 ? dispositivosProp : generateDevices()
  );
  const [modalDispositivo, setModalDispositivo] = useState(null);
  const [filtro, setFiltro] = useState('todos');

  const atualizarTemperaturas = useCallback(() => {
    setDispositivos((prev) =>
      prev.map((d) =>
        d.status === 'online'
          ? {
              ...d,
              temperatura: parseFloat(
                (d.temperatura + faker.number.float({ min: -0.5, max: 0.5, fractionDigits: 1 })).toFixed(1)
              ),
              ultimaAtualizacao: new Date(),
            }
          : d
      )
    );
  }, []);

  useEffect(() => {
    const intervalo = setInterval(atualizarTemperaturas, 5000);
    return () => clearInterval(intervalo);
  }, [atualizarTemperaturas]);

  const dispositivosFiltrados = dispositivos.filter((d) => {
    if (filtro === 'online') return d.status === 'online';
    if (filtro === 'offline') return d.status === 'offline';
    return true;
  });

  const totalOnline = dispositivos.filter((d) => d.status === 'online').length;
  const totalOffline = dispositivos.filter((d) => d.status === 'offline').length;

  return (
    <section className="w-full max-w-7xl mx-auto mt-8 mb-16 px-4 md:px-6">
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">Dispositivos</h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">
              {dispositivos.length} sensores monitorados em tempo real
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-semibold text-slate-600">{totalOnline} online</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="text-sm font-semibold text-slate-600">{totalOffline} offline</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
          className="flex items-center gap-2 mt-5"
          role="group"
          aria-label="Filtros de dispositivos"
        >
          {[
            { key: 'todos', label: `Todos (${dispositivos.length})` },
            { key: 'online', label: `Online (${totalOnline})` },
            { key: 'offline', label: `Offline (${totalOffline})` },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setFiltro(item.key)}
              aria-pressed={filtro === item.key}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 border ${
                filtro === item.key
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {dispositivosFiltrados.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Icons.WifiOff size={24} className="text-slate-400" />
            </div>
            <p className="text-lg font-bold text-slate-700 mb-1">Nenhum dispositivo encontrado</p>
            <p className="text-sm text-slate-400">Tente ajustar o filtro selecionado.</p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {dispositivosFiltrados.map((dispositivo, index) => (
              <DeviceCard
                key={dispositivo.id}
                dispositivo={dispositivo}
                index={index}
                onVerHistorico={setModalDispositivo}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalDispositivo && (
          <HistoricoModal
            dispositivo={modalDispositivo}
            onClose={() => setModalDispositivo(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

export default DashboardBoard;
