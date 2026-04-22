const LINKS = [
  { label: "Política de Privacidade", href: "/privacidade" },
  { label: "Suporte", href: "/suporte" },
];

export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-10 h-12 bg-[#f7f9fa] border-t border-slate-200/80 flex items-center">
      <div className="max-w-screen-xl mx-auto w-full flex items-center justify-between px-6 md:px-10">
        <p className="text-[11px] text-slate-400 font-jakarta">
          © {new Date().getFullYear()} tempomonitor · Todos os direitos reservados
        </p>
        <div className="flex items-center gap-4">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[11px] text-slate-400 hover:text-blue-600 font-jakarta transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
