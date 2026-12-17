import Link from "next/link";
import { Play } from "lucide-react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import type { Dictionary } from "@/data/dictionaries/fr";
import { QuickReadSummary } from "@/features/quick-read/QuickRead";
import { formatDuration } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";

/** Carte du mode lecture rapide : le résumé 30 s, puis les deux portes vers la démo et le détail. */
export function ProjectQuickCard({
  project,
  locale,
  t,
}: {
  project: Project;
  locale: Locale;
  t: Pick<Dictionary, "explorer" | "problems" | "quickRead">;
}) {
  const headingId = `projet-${project.slug}`;
  const href = projectHref(locale, project.slug);

  return (
    <article aria-labelledby={headingId} className="rounded-card border border-line bg-card p-6">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <RefCode>{project.ref}</RefCode>
        <h3 id={headingId} className="text-lg font-medium">
          {project.title}
        </h3>
        <span className="text-sm text-ink-3">{t.problems[project.problem].label}</span>
      </header>
      <p className="mt-1 text-body text-ink-2">{project.tagline}</p>

      <div className="mt-6">
        <QuickReadSummary quickRead={project.quickRead} t={t.quickRead} compact />
      </div>

      <footer className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-4">
        {project.demos.desktop.available ? (
          <Link
            href={`${href}#demo`}
            className="inline-flex h-8 items-center gap-2 rounded-control bg-raised px-3 text-sm text-ink transition-colors duration-150 hover:bg-ink/10"
          >
            <Play size={16} strokeWidth={1.5} className="fill-current" />
            {t.explorer.watchDemo}
            <span className="font-mono text-xs tabular-nums text-ink-3">{formatDuration(project.demos.desktop.durationSeconds)}</span>
          </Link>
        ) : null}
        <ArrowLink href={href}>{t.explorer.details}</ArrowLink>
      </footer>
    </article>
  );
}
