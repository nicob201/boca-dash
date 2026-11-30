import { Card } from './Card.js';

export function Leaders({ title, unit, list }: { title: string; unit: string; list: { name: string; total: number }[] }) {
  return (
    <Card title={title}>
      {list.length === 0 ? (
        <p className="text-sm text-muted">Todavía no hay datos en este torneo.</p>
      ) : (
        <ol className="space-y-1">
          {list.slice(0, 5).map((p, i) => (
            <li key={p.name} className="flex items-center gap-3 border-b border-line/50 py-2">
              <span className="w-5 text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span className="font-condensed text-2xl font-bold text-gold">{p.total}</span>
              <span className="w-20 text-xs text-muted">{unit}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
