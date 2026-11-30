export function Footer() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-8 sm:px-6">
        <img src="/boca.svg" alt="" className="h-10" />
        <div className="text-sm text-muted">
          <p>Proyecto de un hincha, hecho por pasión. No es un sitio oficial del Club Atlético Boca Juniors.</p>
          <p className="mt-1">
            Datos:{' '}
            <a href="https://www.promiedos.com.ar" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
              promiedos.com.ar
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
