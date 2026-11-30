interface Props { label: string; options: string[]; value: string; onChange: (value: string) => void }

export function Chips({ label, options, value, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}
          className="rounded-full border border-line px-3 py-1.5 text-sm text-ink-soft hover:bg-card-high aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:font-bold aria-pressed:text-page"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
