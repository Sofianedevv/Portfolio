interface ViewToggleProps {
  quick: boolean;
  onChange: (quick: boolean) => void;
}

const options = [
  { quick: false, label: "Liste", meta: null },
  { quick: true, label: "Lecture rapide", meta: "30 s" },
] as const;

export function ViewToggle({ quick, onChange }: ViewToggleProps) {
  return (
    <div role="group" aria-label="Affichage des projets" className="inline-flex h-9 shrink-0 rounded-card bg-raised p-1">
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
