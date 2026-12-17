"use client";

import { problems } from "@/data/problems";
import { filterByProblem, formatProjectCount } from "@/lib/project-filters";
import type { ProblemId, Project } from "@/types/project";
import { ProblemFilter } from "./ProblemFilter";
import { ProjectQuickCard } from "./ProjectQuickCard";
import { ProjectRow } from "./ProjectRow";
import { useProjectView } from "./useProjectView";
import type { ProjectView } from "./useProjectView";
import { ViewToggle } from "./ViewToggle";

export function ProjectExplorer({ projects }: { projects: readonly Project[] }) {
  const view = useProjectView();
  return <ExplorerView projects={projects} {...view} />;
}

const noop = () => {};

/** Rendu statique (HTML initial, avant lecture de l'URL) : tous les projets, en liste. */
export function ProjectExplorerFallback({ projects }: { projects: readonly Project[] }) {
  return <ExplorerView projects={projects} problem={null} quick={false} setProblem={noop} setQuick={noop} />;
}

function ExplorerView({ projects, problem, quick, setProblem, setQuick }: { projects: readonly Project[] } & ProjectView) {
  const shown = filterByProblem(projects, problem);

  return (
    <div>
      <div className="flex flex-col gap-4 pt-6 lg:flex-row lg:items-start lg:justify-between">
        <ProblemFilter projects={projects} value={problem} onChange={setProblem} />
        <ViewToggle quick={quick} onChange={setQuick} />
      </div>

      <p aria-live="polite" className="mt-6 font-mono text-xs tabular-nums text-ink-3">
        {formatProjectCount(shown.length, projects.length)}
      </p>

      {shown.length === 0 ? (
        <EmptyState problem={problem} onReset={() => setProblem(null)} />
      ) : quick ? (
        <ul className="mt-4 flex flex-col gap-4">
          {shown.map((project) => (
            <li key={project.ref} className="reveal">
              <ProjectQuickCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {shown.map((project) => (
            <li key={project.ref} className="reveal">
              <ProjectRow project={project} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState({ problem, onReset }: { problem: ProblemId | null; onReset: () => void }) {
  return (
    <div className="mt-4 flex flex-col items-start gap-4 rounded-card border border-line bg-card p-8">
      <div>
        <p className="text-body font-medium">
          {problem ? `Aucun projet « ${problems[problem].label} » pour l'instant` : "Aucun projet pour l'instant"}
        </p>
        <p className="mt-1 text-sm text-ink-2">Les autres catégories contiennent des projets comparables.</p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-9 items-center rounded-control border border-line-strong bg-card px-4 text-sm font-medium transition-colors duration-150 hover:bg-raised"
      >
        Afficher tous les projets
      </button>
    </div>
  );
}
