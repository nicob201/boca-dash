const BOT_URL = 'https://t.me/BocaDashBot';

export function Header({ links }: { links: { id: string; label: string }[] }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-card-low">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <img src="/boca.svg" alt="Escudo de Boca Juniors" className="h-10" />
          <div>
            <h1 className="font-condensed text-2xl font-bold tracking-wider text-gold uppercase">Boca Dash</h1>
            <p className="text-[10px] tracking-wide text-muted uppercase">Estadísticas xeneizes · no oficial</p>
          </div>
        </div>
        <nav aria-label="Secciones" className="hidden gap-6 text-sm lg:flex">
          {links.map((l) => <a key={l.id} href={`#${l.id}`} className="text-ink-soft hover:text-gold">{l.label}</a>)}
        </nav>
        <a
          href={BOT_URL} target="_blank" rel="noopener noreferrer"
          aria-label="Recibí los avisos en Telegram"
          className="flex items-center gap-2 rounded-lg border border-gold px-3 py-2 text-sm font-bold text-gold hover:bg-card-high"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
            <path d="M2 21 23 12 2 3v7l15 2-15 2z" />
          </svg>
          <span className="hidden sm:inline">Recibí los avisos en Telegram</span>
        </a>
      </div>
    </header>
  );
}
