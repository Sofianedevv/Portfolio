import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RefCode } from "@/components/ui/RefCode";
import type { Dictionary } from "@/data/dictionaries/fr";
import type { Locale } from "@/lib/i18n";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";

/** Une ligne du registre de projets sur l'accueil. */
export function ProjectRow({
  project,
  locale,
  problems,
}: {
  project: Project;
  locale: Locale;
  problems: Dictionary["problems"];
}) {
  return (
    <Link
      href={projectHref(locale, project.slug)}
      className="group -mx-3 grid grid-cols-[40px_minmax(0,1fr)_16px] items-baseline gap-x-4 gap-y-1 rounded-control px-3 py-5 transition-colors duration-150 hover:bg-card md:grid-cols-[48px_minmax(0,1fr)_220px_40px_16px] md:gap-x-6"
    >
      <RefCode>{project.ref}</RefCode>
      <span className="min-w-0">
        <span className="block text-lg font-medium">{project.title}</span>
        <span className="mt-1 block text-body text-ink-2">{project.tagline}</span>
      </span>
      <ArrowRight
        size={16}
        strokeWidth={1.5}
        className="self-center text-ink-3 transition-[color,transform] group-hover:text-ink duration-150 group-hover:translate-x-0.5 md:order-last"
      />
      <span className="col-start-2 text-sm text-ink-3 md:col-start-auto">{problems[project.problem].label}</span>
      <span className="hidden font-mono text-xs tabular-nums text-ink-3 md:block">{project.year}</span>
    </Link>
  );
}
