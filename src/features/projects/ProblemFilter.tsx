import type { Dictionary } from "@/data/dictionaries/fr";
import { countProjects } from "@/lib/project-filters";
import { PROBLEM_IDS } from "@/types/project";
import type { ProblemId, Project } from "@/types/project";

interface ProblemFilterProps {
  projects: readonly Project[];
  value: ProblemId | null;
  onChange: (problem: ProblemId | null) => void;
  t: { filterLabel: string; all: string };
  problems: Dictionary["problems"];
}

export function ProblemFilter({ projects, value, onChange, t, problems }: ProblemFilterProps) {
  const options: readonly { id: ProblemId | null; label: string }[] = [
    { id: null, label: t.all },
    ...PROBLEM_IDS.map((id) => ({ id, label: problems[id].label })),
  ];

  return (
    <div role="group" aria-label={t.filterLabel} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id ?? "tous"}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`inline-flex h-9 items-center gap-2 rounded-control border px-3 text-sm transition-colors duration-150 ${
              selected
                ? "border-accent/40 bg-accent/5 text-accent"
                : "border-line-strong bg-card text-ink-2 hover:bg-raised hover:text-ink"
            }`}
          >
            {option.label}
            <span className={`font-mono text-xs tabular-nums ${selected ? "text-accent" : "text-ink-3"}`}>
              {countProjects(projects, option.id)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
