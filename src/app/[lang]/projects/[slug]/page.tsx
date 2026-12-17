import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DecisionRecord } from "@/features/adr/DecisionRecord";
import { ProjectPager } from "@/features/projects/ProjectPager";
import { ProjectLinks } from "@/features/projects/ProjectLinks";
import { ProjectStatus } from "@/features/projects/ProjectStatus";
import { StackList } from "@/features/projects/StackList";
import { QuickRead } from "@/features/quick-read/QuickRead";
import { DemoFormats } from "@/features/video/DemoFormats";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, localePath, plural } from "@/lib/i18n";
import { getAdjacentProjects, getProjectBySlug, getProjects } from "@/lib/projects";

// Les ancres (id) sont communes aux langues ; seuls les libellés sont traduits.
const sectionIds = [
  { id: "demo", key: "demo" },
  { id: "lecture-rapide", key: "quickRead" },
  { id: "decisions", key: "decisions" },
  { id: "stack", key: "stack" },
] as const;

// Mêmes slugs dans toutes les langues ; la langue vient du generateStaticParams du layout.
export function generateStaticParams() {
  return getProjects("fr").map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { lang, slug } = await props.params;
  const project = isLocale(lang) ? getProjectBySlug(lang, slug) : undefined;
  return project ? { title: project.title, description: project.tagline } : {};
}

export default async function ProjectPage(props: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await props.params;
  if (!isLocale(lang)) notFound();
  const project = getProjectBySlug(lang, slug);
  // cacheComponents interdit dynamicParams : un slug inconnu est rejeté ici.
  if (!project) notFound();

  const dict = getDictionary(lang);
  const t = dict.project;
  const { decisions } = project;
  const { previous, next } = getAdjacentProjects(lang, project.slug);

  return (
    <main id="contenu" className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 md:px-8">
      <ArrowLink href={`${localePath(lang, "/")}#projets`} back className="mt-6">
        {t.back}
      </ArrowLink>

      <header className="pt-10 pb-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <RefCode>{project.ref}</RefCode>
          <ProjectStatus status={project.status} label={dict.statuses[project.status]} />
          <span className="font-mono text-xs tabular-nums text-ink-3">{project.year}</span>
          <span className="text-sm text-ink-3">{dict.problems[project.problem].label}</span>
        </div>
        <h1 className="mt-4 text-4xl font-medium md:text-display">{project.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-2">{project.tagline}</p>
        {project.links.length > 0 ? (
          <div className="mt-6">
            <ProjectLinks links={project.links} labels={dict.links} />
          </div>
        ) : null}
      </header>

      <nav aria-label={t.sectionsLabel} className="sticky top-0 z-10 mb-12 border-b border-line bg-paper py-2">
        <div className="-mx-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {sectionIds.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex h-8 shrink-0 items-center rounded-control px-3 text-sm text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
            >
              {t.sections[section.key]}
            </a>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-16">
        {/* La démo ouvre la page : c'est le moment du site, le poster bureau est prioritaire. */}
        <section aria-labelledby="demo">
          <SectionHeading id="demo" title={t.sections.demo} meta={t.demoMeta} />
          <div className="pt-6">
            <DemoFormats demos={project.demos} labels={t} player={dict.player} />
          </div>
        </section>

        <QuickRead quickRead={project.quickRead} t={dict.quickRead} />

        <section aria-labelledby="decisions">
          <SectionHeading
            id="decisions"
            title={plural(lang, decisions.length, t.decisions)}
            meta={`${decisions.length} ADR`}
          />
          <div className="flex flex-col gap-6 pt-6">
            {decisions.map((decision) => (
              <DecisionRecord key={decision.ref} decision={decision} t={dict.adr} />
            ))}
          </div>
        </section>

        <section aria-labelledby="stack">
          <SectionHeading id="stack" title={t.stack} />
          <div className="pt-6">
            <StackList stack={project.stack} />
          </div>
        </section>

        <ProjectPager previous={previous} next={next} locale={lang} t={t.pager} />
      </div>
    </main>
  );
}
