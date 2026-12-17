import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";

/** Pied de la page projet : projet précédent / suivant, puis retour au registre. */
export function ProjectPager({ previous, next }: { previous: Project | undefined; next: Project | undefined }) {
  return (
    <nav aria-label="Autres projets" className="reveal">
      {previous || next ? (
        <div className="grid gap-4 md:grid-cols-2">
          {previous ? <PagerLink project={previous} direction="previous" /> : null}
          {next ? <PagerLink project={next} direction="next" /> : null}
        </div>
      ) : null}
      <ArrowLink href="/#projets" back className="mt-6">
        Tous les projets
      </ArrowLink>
    </nav>
  );
}

function PagerLink({ project, direction }: { project: Project; direction: "previous" | "next" }) {
  const isNext = direction === "next";
  return (
    <Link
      href={projectHref(project.slug)}
      rel={isNext ? "next" : "prev"}
      className={`group flex flex-col gap-2 rounded-card border border-line bg-card p-5 transition-colors duration-150 hover:bg-raised ${isNext ? "md:col-start-2 md:items-end md:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-2 text-sm text-ink-3">
        {isNext ? null : <ArrowLeft size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:-translate-x-0.5" />}
        {isNext ? "Projet suivant" : "Projet précédent"}
        {isNext ? <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:translate-x-0.5" /> : null}
      </span>
      <span className="flex items-baseline gap-3">
        <RefCode>{project.ref}</RefCode>
        <span className="text-lg font-medium text-ink">{project.title}</span>
      </span>
    </Link>
  );
}
