import type { ReactNode } from 'react';

export function Card({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col rounded-xl border border-line bg-card-low p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <h2 className="font-condensed text-xl font-bold">{title}</h2>
        {aside && <p className="text-xs text-muted">{aside}</p>}
      </div>
      {children}
    </section>
  );
}
