import { useState, useRef, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NOTIFICATIONS = [
  { id: 1, mensagem: 'Sensor T-04 acima do limite: 38.2°C', tempo: '2 min atrás', lida: false, tipo: 'critico' },
  { id: 2, mensagem: 'Sensor T-07 normalizado com sucesso', tempo: '15 min atrás', lida: false, tipo: 'ok' },
  { id: 3, mensagem: 'Alerta de temperatura no setor B: 35.8°C', tempo: '1h atrás', lida: true, tipo: 'aviso' },
  { id: 4, mensagem: 'Manutenção programada para Sensor T-01', tempo: '3h atrás', lida: true, tipo: 'info' },
];

function Header({ usuario_nome }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificacoes, setNotificacoes] = useState(NOTIFICATIONS);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const contadorNaoLidas = notificacoes.filter((n) => !n.lida).length;
  const nomeExibido = usuario_nome || 'Usuário';
  const iniciais = nomeExibido
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function marcarTodasLidas() {
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
  }

  function marcarLida(id) {
    setNotificacoes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
    );
  }

  function getTipoStyles(tipo) {
    if (tipo === 'critico') return 'bg-red-100 text-red-600';
    if (tipo === 'aviso') return 'bg-amber-100 text-amber-600';
    if (tipo === 'ok') return 'bg-emerald-100 text-emerald-600';
    return 'bg-blue-100 text-blue-500';
  }

  function getTipoIcon(tipo) {
    if (tipo === 'critico') return Icons.AlertTriangle;
    if (tipo === 'aviso') return Icons.Thermometer;
    if (tipo === 'ok') return Icons.CheckCircle;
    return Icons.Info;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm">
      <div className="max-w-screen-xl mx-auto h-full flex items-center justify-between px-6 md:px-10">

        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-[10px] bg-blue-600">
            <Icons.Thermometer className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-bold tracking-tight text-slate-800 font-jakarta">
            tempo<span className="text-blue-600">monitor</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <a
            href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13.5px] font-medium text-blue-600 bg-blue-50 transition-all duration-200 font-jakarta"
          >
            <Icons.LayoutDashboard className="w-4 h-4" />
            Dashboard
          </a>
        </nav>

        <div className="flex items-center gap-3">

          <div className="relative" ref={notifRef}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="Notificações"
              className="relative flex items-center justify-center w-10 h-10 rounded-[12px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-all duration-200"
            >
              <Icons.Bell className="w-4.5 h-4.5" />
              {contadorNaoLidas > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-4.5 h-4.5 text-[10px] font-bold text-white bg-red-500 rounded-full leading-none">
                  {contadorNaoLidas > 9 ? '9+' : contadorNaoLidas}
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 top-[calc(100%+10px)] w-[360px] bg-white/95 backdrop-blur-xl rounded-[20px] border border-slate-200/80 shadow-xl overflow-hidden"
                >
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <div>
                      <p className="text-[13px] font-bold text-slate-800 font-jakarta">Notificações</p>
                      {contadorNaoLidas > 0 && (
                        <p className="text-[11px] text-slate-400 font-jakarta mt-0.5">{contadorNaoLidas} não lida{contadorNaoLidas > 1 ? 's' : ''}</p>
                      )}
                    </div>
                    {contadorNaoLidas > 0 && (
                      <button
                        onClick={marcarTodasLidas}
                        className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold font-jakarta transition-colors duration-150"
                      >
                        Marcar todas como lidas
                      </button>
                    )}
                  </div>

                  <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-50">
                    {notificacoes.map((notif) => {
                      const TipoIcon = getTipoIcon(notif.tipo);
                      return (
                        <motion.div
                          key={notif.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={`flex items-start gap-3 px-5 py-3.5 cursor-pointer transition-colors duration-150 ${
                            notif.lida ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/40 hover:bg-blue-50/70'
                          }`}
                          onClick={() => marcarLida(notif.id)}
                        >
                          <div className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-[10px] ${getTipoStyles(notif.tipo)}`}>
                            <TipoIcon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-[12.5px] leading-snug font-jakarta ${notif.lida ? 'text-slate-500 font-normal' : 'text-slate-700 font-medium'}`}>
                              {notif.mensagem}
                            </p>
                            <p className="text-[11px] text-slate-400 font-jakarta mt-1">{notif.tempo}</p>
                          </div>
                          {!notif.lida && (
                            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
                    <button className="w-full text-[12px] text-slate-400 hover:text-blue-600 font-medium font-jakarta transition-colors duration-150 text-center">
                      Ver todas as notificações
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={profileRef}>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label="Menu do perfil"
              className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-[14px] bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all duration-200"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-[10px] bg-gradient-to-br from-blue-500 to-blue-700 text-white text-[11px] font-bold font-jakarta flex-shrink-0">
                {iniciais}
              </div>
              <span className="hidden md:block text-[13px] font-semibold text-slate-700 font-jakarta max-w-[100px] truncate">
                {nomeExibido}
              </span>
              <Icons.ChevronDown
                className={`hidden md:block w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </motion.button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 top-[calc(100%+10px)] w-[220px] bg-white/95 backdrop-blur-xl rounded-[20px] border border-slate-200/80 shadow-xl overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-100">
                    <p className="text-[13px] font-bold text-slate-800 font-jakarta truncate">{nomeExibido}</p>
                    <p className="text-[11px] text-slate-400 font-jakarta mt-0.5">Operador de Sensores</p>
                  </div>

                  <div className="py-2">
                    {[
                      { icon: Icons.User, label: 'Meu Perfil' },
                      { icon: Icons.Settings, label: 'Configurações' },
                      { icon: Icons.Shield, label: 'Segurança' },
                    ].map(({ icon: ItemIcon, label }) => (
                      <button
                        key={label}
                        className="w-full flex items-center gap-3 px-5 py-2.5 text-[13px] font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50/60 font-jakarta transition-all duration-150"
                      >
                        <ItemIcon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 py-2">
                    <button className="w-full flex items-center gap-3 px-5 py-2.5 text-[13px] font-medium text-red-500 hover:bg-red-50 font-jakarta transition-all duration-150">
                      <Icons.LogOut className="w-4 h-4" />
                      Sair
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
