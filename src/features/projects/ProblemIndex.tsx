import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { problems } from "@/data/problems";
import { PROBLEM_PARAM, countProjects } from "@/lib/project-filters";
import { PROBLEM_IDS } from "@/types/project";
import type { Project } from "@/types/project";

/** Entrée du hero : chaque problème résolu mène directement à la liste filtrée. */
export function ProblemIndex({ projects }: { projects: readonly Project[] }) {
  return (
    <nav aria-label="Projets par problème résolu" className="rounded-2xl border border-line bg-card p-2">
      <p className="px-4 pt-3 pb-2 text-sm text-ink-3">Par problème résolu</p>
      <ul>
        {PROBLEM_IDS.map((id) => (
          <li key={id}>
            <Link
              href={`/?${PROBLEM_PARAM}=${id}#projets`}
              className="group grid grid-cols-[minmax(0,1fr)_24px_16px] items-center gap-3 rounded-xl px-4 py-3 transition-colors duration-150 hover:bg-raised"
            >
              <span>
                <span className="block text-body font-medium">{problems[id].label}</span>
                <span className="block text-sm leading-5 text-ink-2">{problems[id].summary}</span>
              </span>
              <span className="text-right font-mono text-xs tabular-nums text-ink-3">{countProjects(projects, id)}</span>
              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
