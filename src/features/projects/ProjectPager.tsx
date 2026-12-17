import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import type { Dictionary } from "@/data/dictionaries/fr";
import { localePath } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";

/** Pied de la page projet : projet précédent / suivant, puis retour au registre. */
export function ProjectPager({
  previous,
  next,
  locale,
  t,
}: {
  previous: Project | undefined;
  next: Project | undefined;
  locale: Locale;
  t: Dictionary["project"]["pager"];
}) {
  return (
    <nav aria-label={t.label} className="reveal">
      {previous || next ? (
        <div className="grid gap-4 md:grid-cols-2">
          {previous ? <PagerLink project={previous} locale={locale} label={t.previous} direction="previous" /> : null}
          {next ? <PagerLink project={next} locale={locale} label={t.next} direction="next" /> : null}
        </div>
      ) : null}
      <ArrowLink href={`${localePath(locale, "/")}#projets`} back className="mt-6">
        {t.all}
      </ArrowLink>
    </nav>
  );
}

function PagerLink({
  project,
  locale,
  label,
  direction,
}: {
  project: Project;
  locale: Locale;
  label: string;
  direction: "previous" | "next";
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={projectHref(locale, project.slug)}
      rel={isNext ? "next" : "prev"}
      className={`group flex flex-col gap-2 rounded-card border border-line bg-card p-5 transition-colors duration-150 hover:bg-raised ${isNext ? "md:col-start-2 md:items-end md:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-2 text-sm text-ink-3">
        {isNext ? null : <ArrowLeft size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:-translate-x-0.5" />}
        {label}
        {isNext ? <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:translate-x-0.5" /> : null}
      </span>
      <span className="flex items-baseline gap-3">
        <RefCode>{project.ref}</RefCode>
        <span className="text-lg font-medium text-ink">{project.title}</span>
      </span>
    </Link>
  );
}
