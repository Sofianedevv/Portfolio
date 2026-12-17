interface ViewToggleProps {
  quick: boolean;
  onChange: (quick: boolean) => void;
  t: { viewLabel: string; list: string; quick: string; quickMeta: string };
}

export function ViewToggle({ quick, onChange, t }: ViewToggleProps) {
  const options = [
    { quick: false, label: t.list, meta: null },
    { quick: true, label: t.quick, meta: t.quickMeta },
  ];
  return (
    <div role="group" aria-label={t.viewLabel} className="inline-flex h-9 shrink-0 rounded-card bg-raised p-1">
      {options.map((option) => {
        const selected = option.quick === quick;
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.quick)}
            className={`inline-flex items-center gap-2 rounded-control px-3 text-sm transition-colors duration-150 ${
              selected ? "bg-card text-ink shadow-xs" : "text-ink-2 hover:text-ink"
            }`}
          >
            {option.label}
            {option.meta ? <span className="font-mono text-xs tabular-nums text-ink-3">{option.meta}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
