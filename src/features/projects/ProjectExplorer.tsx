"use client";

import type { Dictionary } from "@/data/dictionaries/fr";
import { fill } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { filterByProblem, formatProjectCount } from "@/lib/project-filters";
import type { ProblemId, Project } from "@/types/project";
import { ProblemFilter } from "./ProblemFilter";
import { ProjectQuickCard } from "./ProjectQuickCard";
import { ProjectRow } from "./ProjectRow";
import { useProjectView } from "./useProjectView";
import type { ProjectView } from "./useProjectView";
import { ViewToggle } from "./ViewToggle";

export type ExplorerText = Pick<Dictionary, "explorer" | "problems" | "quickRead">;

interface ExplorerProps {
  projects: readonly Project[];
  locale: Locale;
  t: ExplorerText;
}

export function ProjectExplorer(props: ExplorerProps) {
  const view = useProjectView();
  return <ExplorerView {...props} {...view} />;
}

const noop = () => {};

/** Rendu statique (HTML initial, avant lecture de l'URL) : tous les projets, en liste. */
export function ProjectExplorerFallback(props: ExplorerProps) {
  return <ExplorerView {...props} problem={null} quick={false} setProblem={noop} setQuick={noop} />;
}

function ExplorerView({ projects, locale, t, problem, quick, setProblem, setQuick }: ExplorerProps & ProjectView) {
  const shown = filterByProblem(projects, problem);

  return (
    <div>
      <div className="flex flex-col gap-4 pt-6 lg:flex-row lg:items-start lg:justify-between">
        <ProblemFilter projects={projects} value={problem} onChange={setProblem} t={t.explorer} problems={t.problems} />
        <ViewToggle quick={quick} onChange={setQuick} t={t.explorer} />
      </div>

      <p aria-live="polite" className="mt-6 font-mono text-xs tabular-nums text-ink-3">
        {formatProjectCount(shown.length, projects.length, locale, t.explorer)}
      </p>

      {shown.length === 0 ? (
        <EmptyState problem={problem} onReset={() => setProblem(null)} t={t} />
      ) : quick ? (
        <ul className="mt-4 flex flex-col gap-4">
          {shown.map((project) => (
            <li key={project.ref} className="reveal">
              <ProjectQuickCard project={project} locale={locale} t={t} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {shown.map((project) => (
            <li key={project.ref} className="reveal">
              <ProjectRow project={project} locale={locale} problems={t.problems} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState({ problem, onReset, t }: { problem: ProblemId | null; onReset: () => void; t: ExplorerText }) {
  return (
    <div className="mt-4 flex flex-col items-start gap-4 rounded-card border border-line bg-card p-8">
      <div>
        <p className="text-body font-medium">
          {problem ? fill(t.explorer.emptyFor, { problem: t.problems[problem].label }) : t.explorer.empty}
        </p>
        <p className="mt-1 text-sm text-ink-2">{t.explorer.emptyHint}</p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-9 items-center rounded-control border border-line-strong bg-card px-4 text-sm font-medium transition-colors duration-150 hover:bg-raised"
      >
        {t.explorer.showAll}
      </button>
    </div>
  );
}
