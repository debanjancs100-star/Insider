export function SiteFooter() {
  return (
    <footer className="px-6 md:px-10 py-10 border-t border-white/10 bg-[#2c3028]/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
      <div className="flex items-center gap-3">
        <span className="w-2 h-2 rounded-full bg-[#b7cca8]/70" aria-hidden="true" />
        <span className="text-[11px] uppercase tracking-[0.16em] text-white/55 font-normal">
          © {new Date().getFullYear()} INSIDER Marketplace
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-[11px] uppercase text-white/45 tracking-[0.16em]">Contact</span>
        <span className="text-xs font-light text-white/80">hq@insider.build</span>
      </div>
    </footer>
  );
}
