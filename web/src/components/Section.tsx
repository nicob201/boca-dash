import type { ReactNode } from 'react';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    // scroll-mt: the sticky header must not cover the title after an anchor jump.
    <section id={id} className="scroll-mt-28 space-y-3 lg:scroll-mt-20">
      <h2 className="font-condensed text-3xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
