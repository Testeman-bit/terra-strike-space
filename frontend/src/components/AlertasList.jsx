import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const LEVEL_CONFIG = {
  normal: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-700',
    icon: 'CheckCircle',
    label: 'Normal',
    hoverBg: 'hover:bg-emerald-100',
  },
  atencao: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-700',
    icon: 'AlertTriangle',
    label: 'Atenção',
    hoverBg: 'hover:bg-amber-100',
  },
  critico: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-700',
    icon: 'AlertOctagon',
    label: 'Crítico',
    hoverBg: 'hover:bg-red-100',
  },
};

function AlertaItem({ alerta, index }) {
  const nivel = alerta.nivel || 'normal';
  const config = LEVEL_CONFIG[nivel] || LEVEL_CONFIG.normal;
  const IconComponent = Icons[config.icon] || Icons.HelpCircle;
  const isCritical = nivel === 'critico';

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05, ease: 'easeOut' }}
      className={`
        relative flex items-start gap-3 p-3 rounded-2xl border
        transition-all duration-300 cursor-default
        ${config.bg} ${config.border} ${config.hoverBg}
      `}
    >
      {isCritical && (
        <span
          className="absolute inset-0 rounded-2xl border-2 border-red-400 animate-pulse pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${config.iconBg}`}>
        <IconComponent
          size={16}
          className={`${config.iconColor} ${isCritical ? 'animate-pulse' : ''}`}
          aria-hidden="true"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-slate-800 leading-snug truncate">
          {alerta.mensagem || 'Alerta de temperatura'}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 truncate">
          {alerta.dispositivo || 'Sensor desconhecido'}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${config.badgeBg} ${config.badgeText}`}
          >
            {config.label}
          </span>
          <span className="text-[10px] text-slate-400 font-medium tabular-nums">
            {alerta.hora || '--:--'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function AlertasList({ alertas }) {
  const listaAlertas = Array.isArray(alertas) ? alertas : [];

  const criticos = listaAlertas.filter((a) => a.nivel === 'critico').length;
  const atencao = listaAlertas.filter((a) => a.nivel === 'atencao').length;

  return (
    <aside
      aria-label="Alertas Recentes"
      className="
        sticky top-24
        w-full
        bg-white/80 backdrop-blur-xl
        rounded-[20px]
        shadow-lg ring-1 ring-slate-200/60
        py-6 px-4
        flex flex-col
        max-h-[60vh]
        overflow-hidden
      "
    >
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-jakarta">
          Alertas Recentes
        </h2>
        {listaAlertas.length > 0 && (
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
            {listaAlertas.length}
          </span>
        )}
      </div>

      {(criticos > 0 || atencao > 0) && (
        <div className="flex gap-2 mb-4 shrink-0">
          {criticos > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-red-50 border border-red-200">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
              <span className="text-[10px] font-semibold text-red-700">
                {criticos} {criticos === 1 ? 'crítico' : 'críticos'}
              </span>
            </div>
          )}
          {atencao > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              <span className="text-[10px] font-semibold text-amber-700">
                {atencao} {atencao === 1 ? 'atenção' : 'atenções'}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {listaAlertas.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center py-10 gap-3"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <Icons.CheckCircle size={20} className="text-emerald-500" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold text-slate-500 text-center">
              Nenhum alerta ativo
            </p>
            <p className="text-[10px] text-slate-400 text-center">
              Todos os sensores operando normalmente
            </p>
          </motion.div>
        ) : (
          <div className="space-y-2 pr-0.5">
            <AnimatePresence initial={false}>
              {listaAlertas.map((alerta, index) => (
                <AlertaItem
                  key={alerta.id || `alerta-${index}`}
                  alerta={alerta}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {listaAlertas.length > 4 && (
        <div className="shrink-0 pt-3 mt-2 border-t border-slate-100">
          <p className="text-[10px] text-slate-400 text-center font-medium">
            Role para ver todos os {listaAlertas.length} alertas
          </p>
        </div>
      )}
    </aside>
  );
}

export default AlertasList;
