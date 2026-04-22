import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const TIPO_CONFIG = {
  alerta: { icon: 'AlertTriangle', color: 'text-amber-500', bg: 'bg-amber-50' },
  critico: { icon: 'AlertOctagon', color: 'text-red-500', bg: 'bg-red-50' },
  info: { icon: 'Info', color: 'text-blue-500', bg: 'bg-blue-50' },
  ok: { icon: 'CheckCircle2', color: 'text-emerald-500', bg: 'bg-emerald-50' },
};

function formatarHora(data) {
  const agora = new Date();
  const diff = Math.floor((agora - new Date(data)) / 1000);
  if (diff < 60) return 'agora mesmo';
  if (diff < 3600) return `${Math.floor(diff / 60)}min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
  return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export default function NotificacoesPopover({ notificacoes = [] }) {
  const [aberto, setAberto] = useState(false);
  const [lidas, setLidas] = useState(new Set());
  const popoverRef = useRef(null);
  const triggerRef = useRef(null);

  const ultimasNotificacoes = notificacoes.slice(0, 5);
  const naoLidas = ultimasNotificacoes.filter((n) => !lidas.has(n.id)).length;

  useEffect(() => {
    function handleClickFora(e) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setAberto(false);
      }
    }
    if (aberto) {
      document.addEventListener('mousedown', handleClickFora);
    }
    return () => document.removeEventListener('mousedown', handleClickFora);
  }, [aberto]);

  function handleToggle() {
    setAberto((prev) => !prev);
  }

  function marcarTodasLidas() {
    const ids = ultimasNotificacoes.map((n) => n.id);
    setLidas((prev) => new Set([...prev, ...ids]));
  }

  function marcarUmaLida(id) {
    setLidas((prev) => new Set([...prev, id]));
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        onClick={handleToggle}
        aria-label="Abrir notificações"
        aria-expanded={aberto}
        aria-haspopup="true"
        className="relative flex items-center justify-center w-10 h-10 rounded-[20px] bg-white/60 backdrop-blur-md border border-white/40 shadow-sm hover:bg-white/80 hover:shadow-md transition-all duration-300 cursor-pointer"
      >
        <Icons.Bell className="w-5 h-5 text-slate-600" strokeWidth={1.8} />
        <AnimatePresence>
          {naoLidas > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#2563eb] text-white text-[10px] font-bold font-jakarta leading-none shadow-sm"
            >
              {naoLidas > 9 ? '9+' : naoLidas}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {aberto && (
          <motion.div
            ref={popoverRef}
            key="popover"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            role="dialog"
            aria-label="Painel de notificações"
            className="absolute top-12 right-0 z-50 w-80 bg-white/90 backdrop-blur-xl rounded-[20px] shadow-2xl border border-white/60 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Icons.Bell className="w-4 h-4 text-[#2563eb]" strokeWidth={2} />
                <span className="text-sm font-semibold text-slate-800 font-jakarta tracking-tight">
                  Notificações
                </span>
                {naoLidas > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#2563eb]/10 text-[#2563eb] text-[10px] font-bold font-jakarta">
                    {naoLidas} nova{naoLidas > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              {naoLidas > 0 && (
                <button
                  onClick={marcarTodasLidas}
                  className="text-[11px] text-[#34b3ff] font-medium font-jakarta hover:text-[#2563eb] transition-colors duration-200 cursor-pointer"
                >
                  Marcar todas
                </button>
              )}
            </div>

            <div className="py-1">
              {ultimasNotificacoes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 px-4 gap-2">
                  <div className="w-10 h-10 rounded-[20px] bg-slate-100 flex items-center justify-center">
                    <Icons.BellOff className="w-5 h-5 text-slate-400" strokeWidth={1.6} />
                  </div>
                  <p className="text-sm text-slate-400 font-jakarta text-center">
                    Nenhuma notificação recente
                  </p>
                </div>
              ) : (
                ultimasNotificacoes.map((notif, index) => {
                  const tipo = TIPO_CONFIG[notif.tipo] || TIPO_CONFIG.info;
                  const IconComp = Icons[tipo.icon] || Icons.Info;
                  const estaLida = lidas.has(notif.id);

                  return (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.2, ease: 'easeOut' }}
                      onClick={() => marcarUmaLida(notif.id)}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-all duration-200 hover:bg-slate-50/80 ${
                        !estaLida ? 'bg-[#2563eb]/[0.03]' : ''
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 mt-0.5 w-7 h-7 rounded-[10px] flex items-center justify-center ${tipo.bg}`}
                      >
                        <IconComp className={`w-3.5 h-3.5 ${tipo.color}`} strokeWidth={2} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs leading-snug font-jakarta ${
                            estaLida ? 'text-slate-500 font-normal' : 'text-slate-700 font-medium'
                          }`}
                        >
                          {notif.mensagem}
                        </p>
                        {notif.sensor && (
                          <p className="text-[10px] text-slate-400 font-jakarta mt-0.5 truncate">
                            {notif.sensor}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-400 font-jakarta mt-0.5">
                          {formatarHora(notif.criadoEm)}
                        </p>
                      </div>

                      {!estaLida && (
                        <div className="flex-shrink-0 mt-1.5 w-2 h-2 rounded-full bg-[#2563eb] shadow-sm" />
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {ultimasNotificacoes.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-100">
                <button
                  onClick={() => setAberto(false)}
                  className="w-full text-center text-xs text-[#2563eb] font-semibold font-jakarta hover:text-[#34b3ff] transition-colors duration-200 cursor-pointer"
                >
                  Ver todas as notificações
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}