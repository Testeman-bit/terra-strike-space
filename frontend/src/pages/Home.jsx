import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { faker } from '@faker-js/faker';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import DashboardBoard from '../components/DashboardBoard';
import AlertasList from '../components/AlertasList';
import InsightsBox from '../components/InsightsBox';

const USUARIO_NOME = 'Ana Beatriz';

const NIVEIS_ALERTA = ['normal', 'atencao', 'critico'];
const SENSOR_NOMES = [
  'Sensor Sala A', 'Sensor Sala B', 'Sensor Corredor', 'Sensor Recepção',
  'Sensor Laboratório', 'Sensor Arquivo', 'Sensor Servidor', 'Sensor Depósito',
];

const generateAlertas = () =>
  Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, (_, i) => ({
    id: faker.string.uuid(),
    mensagem: faker.helpers.arrayElement([
      'Temperatura acima do limite máximo',
      'Sensor sem comunicação há 5 minutos',
      'Variação brusca detectada',
      'Temperatura estabilizada no intervalo normal',
      'Pico de temperatura registrado',
      'Sensor retomou operação normal',
      'Limite inferior de temperatura atingido',
      'Falha de leitura intermitente detectada',
    ]),
    nivel: faker.helpers.arrayElement(NIVEIS_ALERTA),
    dispositivo: SENSOR_NOMES[i % SENSOR_NOMES.length],
    hora: faker.date.recent({ days: 0.1 }).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    timestamp: faker.date.recent({ days: 0.1 }).toISOString(),
    dispositivo_id: faker.string.uuid(),
  }));

const generateInsights = () => [
  `Temperatura média dos sensores subiu ${faker.number.float({ min: 0.5, max: 2.5, fractionDigits: 1 })}°C nas últimas 6h`,
  `Sensor Sala B apresenta variação acima de ${faker.number.float({ min: 1.0, max: 3.0, fractionDigits: 1 })}°C por hora`,
  `${faker.number.int({ min: 2, max: 5 })} sensores operando consistentemente dentro do intervalo ideal`,
  `Pico máximo registrado: ${faker.number.float({ min: 30, max: 38, fractionDigits: 1 })}°C no Sensor Servidor`,
  `Padrão estável detectado nas últimas ${faker.number.int({ min: 2, max: 8 })} horas no Térreo`,
  `Recomendado verificar ventilação no Andar 2 — temperatura elevada persistente`,
];

const generateNotificacoes = () =>
  Array.from({ length: faker.number.int({ min: 4, max: 9 }) }, (_, i) => ({
    id: faker.string.uuid(),
    conteudo: faker.helpers.arrayElement([
      'Alerta crítico no Sensor T-04',
      'Sensor T-07 normalizado',
      'Manutenção programada amanhã',
      'Relatório semanal disponível',
      'Limite de temperatura ajustado',
      'Novo sensor adicionado ao sistema',
      'Backup de dados realizado com sucesso',
    ]),
    lida: faker.datatype.boolean({ probability: 0.4 }),
    timestamp: faker.date.recent({ days: 1 }).toISOString(),
    tipo: faker.helpers.arrayElement(['alerta', 'critico', 'info', 'ok']),
    sensor: SENSOR_NOMES[i % SENSOR_NOMES.length],
    criadoEm: faker.date.recent({ days: 1 }).toISOString(),
    mensagem: faker.helpers.arrayElement([
      'Sensor T-04 acima do limite: 38.2°C',
      'Sensor T-07 normalizado com sucesso',
      'Alerta de temperatura no setor B',
      'Manutenção programada para Sensor T-01',
      'Relatório de temperatura disponível',
      'Limite ajustado para 32°C',
    ]),
  }));

const generateEstatisticas = (alertas) => {
  const criticos = alertas.filter((a) => a.nivel === 'critico').length;
  const atencao = alertas.filter((a) => a.nivel === 'atencao').length;
  const normais = alertas.filter((a) => a.nivel === 'normal').length;
  return {
    totalAlertas: alertas.length,
    criticos,
    atencao,
    normais,
    tempMedia: parseFloat((faker.number.float({ min: 20, max: 29, fractionDigits: 1 })).toFixed(1)),
    uptime: faker.number.int({ min: 94, max: 100 }),
  };
};

const statItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

function StatCard({ icon, label, value, sub, accentClass, bgClass, borderClass }) {
  const IconComp = Icons?.[icon] || Icons.HelpCircle;
  return (
    <motion.div
      variants={statItemVariants}
      className={`flex items-center gap-4 px-5 py-4 rounded-[20px] border ${bgClass} ${borderClass} shadow-sm`}
    >
      <div className={`flex items-center justify-center w-11 h-11 rounded-2xl ${accentClass} shrink-0`}>
        <IconComp size={20} className="text-white" strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 font-jakarta truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-800 font-jakarta leading-tight">{value}</p>
        {sub && <p className="text-[11px] text-slate-400 font-jakarta mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

function SyncIndicator({ loading }) {
  return (
    <motion.div
      animate={loading ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
      transition={loading ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : {}}
      className="flex items-center gap-2"
    >
      <span
        className={`w-2 h-2 rounded-full ${
          loading ? 'bg-amber-400' : 'bg-emerald-400'
        } transition-colors duration-500`}
      />
      <span className="text-[11px] font-semibold text-slate-400 font-jakarta">
        {loading ? 'Sincronizando...' : 'Dados em tempo real'}
      </span>
    </motion.div>
  );
}

function Home() {
  const [alertas, setAlertas] = useState(() => generateAlertas());
  const [insights, setInsights] = useState(() => generateInsights());
  const [notificacoes] = useState(() => generateNotificacoes());
  const [estatisticas, setEstatisticas] = useState(() => generateEstatisticas(generateAlertas()));
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(() => new Date());

  const refreshData = useCallback(() => {
    setSyncing(true);
    setTimeout(() => {
      const novosAlertas = generateAlertas();
      setAlertas(novosAlertas);
      setInsights(generateInsights());
      setEstatisticas(generateEstatisticas(novosAlertas));
      setLastSync(new Date());
      setSyncing(false);
    }, 900);
  }, []);

  useEffect(() => {
    const intervalo = setInterval(refreshData, 15000);
    return () => clearInterval(intervalo);
  }, [refreshData]);

  const formatLastSync = (date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 font-jakarta">
      <div
        className="fixed inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] rounded-full bg-blue-100/40 blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] rounded-full bg-sky-100/30 blur-3xl" />
        <div className="absolute top-1/2 left-0 w-[300px] h-[300px] rounded-full bg-slate-100/60 blur-3xl" />
      </div>

      <Header usuario_nome={USUARIO_NOME} notificacoes_novas={notificacoes.filter((n) => !n.lida).length} />

      <main className="relative z-0 max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-20">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-blue-600">
                <Icons.LayoutDashboard size={14} className="text-white" strokeWidth={2.2} />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 font-jakarta">
                Painel de Controle
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight leading-tight">
              Monitoramento IoT
            </h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">
              Olá, <span className="text-blue-600 font-semibold">{USUARIO_NOME.split(' ')[0]}</span> — seus sensores estão sendo monitorados em tempo real.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <SyncIndicator loading={syncing} />
            <p className="text-[10px] text-slate-400 font-jakarta">
              Última sync: {formatLastSync(lastSync)}
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={refreshData}
              disabled={syncing}
              aria-label="Atualizar dados"
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold font-jakarta shadow-sm hover:shadow-md hover:shadow-blue-200 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <motion.span
                animate={syncing ? { rotate: 360 } : { rotate: 0 }}
                transition={syncing ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}
                className="inline-flex"
              >
                <Icons.RefreshCw size={13} strokeWidth={2.2} />
              </motion.span>
              Atualizar
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <StatCard
            icon="Bell"
            label="Total Alertas"
            value={estatisticas.totalAlertas}
            sub="Ativos agora"
            accentClass="bg-blue-600"
            bgClass="bg-white/80 backdrop-blur-md"
            borderClass="border-blue-100"
          />
          <StatCard
            icon="AlertOctagon"
            label="Críticos"
            value={estatisticas.criticos}
            sub="Requer atenção"
            accentClass="bg-red-500"
            bgClass="bg-white/80 backdrop-blur-md"
            borderClass="border-red-100"
          />
          <StatCard
            icon="Thermometer"
            label="Temp. Média"
            value={`${estatisticas.tempMedia}°C`}
            sub="Todos os sensores"
            accentClass="bg-amber-500"
            bgClass="bg-white/80 backdrop-blur-md"
            borderClass="border-amber-100"
          />
          <StatCard
            icon="Activity"
            label="Uptime"
            value={`${estatisticas.uptime}%`}
            sub="Disponibilidade"
            accentClass="bg-emerald-500"
            bgClass="bg-white/80 backdrop-blur-md"
            borderClass="border-emerald-100"
          />
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            className="flex-1 min-w-0"
          >
            <DashboardBoard />
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: 'easeOut' }}
            className="w-full lg:w-[320px] xl:w-[360px] shrink-0 flex flex-col gap-4 lg:sticky lg:top-24"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={insights.join(',').slice(0, 30)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <InsightsBox insights={insights} />
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={alertas.length + alertas.map((a) => a.id).join('').slice(0, 20)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, delay: 0.05, ease: 'easeOut' }}
              >
                <AlertasList alertas={alertas} />
              </motion.div>
            </AnimatePresence>
          </motion.aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
