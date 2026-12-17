import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/data/dictionaries/fr";
import { localePath } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { PROBLEM_PARAM, countProjects } from "@/lib/project-filters";
import { PROBLEM_IDS } from "@/types/project";
import type { Project } from "@/types/project";

/** Entrée du hero : chaque problème résolu mène directement à la liste filtrée. */
export function ProblemIndex({
  projects,
  locale,
  t,
  problems,
}: {
  projects: readonly Project[];
  locale: Locale;
  t: Dictionary["home"]["problemIndex"];
  problems: Dictionary["problems"];
}) {
  return (
    <nav aria-label={t.ariaLabel}>
      <p className="mb-3 text-sm text-ink-3">{t.label}</p>
      <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {PROBLEM_IDS.map((id) => (
          <li key={id} className="bg-card">
              <Link
                href={`${localePath(locale, "/")}?${PROBLEM_PARAM}=${id}#projets`}
                className="group flex h-full flex-col gap-1 px-5 py-4 transition-colors sm:py-5 duration-150 hover:bg-raised"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-body font-medium">{problems[id].label}</span>
                  <span className="font-mono text-xs tabular-nums text-ink-3">{countProjects(projects, id)}</span>
                </span>
                <span className="hidden text-sm text-ink-2 sm:block">{problems[id].summary}</span>
                <span aria-hidden className="mt-auto hidden pt-3 text-ink-3 sm:block transition-colors duration-150 group-hover:text-ink">
                  <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
