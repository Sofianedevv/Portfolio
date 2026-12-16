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
import { DemoPlayer } from "@/features/video/DemoPlayer";
import { problems } from "@/data/problems";
import { formatDuration } from "@/lib/format";
import { getAdjacentProjects, getProjectBySlug, getProjects } from "@/lib/projects";

const sections = [
  { id: "demo", label: "Démo" },
  { id: "lecture-rapide", label: "Lecture rapide" },
  { id: "decisions", label: "Décision d'archi" },
  { id: "stack", label: "Stack" },
] as const;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  return project ? { title: project.title, description: project.tagline } : {};
}

export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  // cacheComponents interdit dynamicParams : un slug inconnu est rejeté ici.
  if (!project) notFound();

  const { demo, decisions } = project;
  const { previous, next } = getAdjacentProjects(project.slug);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 md:px-8">
      <ArrowLink href="/#projets" back className="mt-6">
        Projets
      </ArrowLink>

      <header className="pt-10 pb-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <RefCode>{project.ref}</RefCode>
          <ProjectStatus status={project.status} />
          <span className="font-mono text-xs tabular-nums text-ink-3">{project.year}</span>
          <span className="text-sm text-ink-3">{problems[project.problem].label}</span>
        </div>
        <h1 className="mt-4 text-4xl leading-[1.08] font-medium tracking-[-0.02em] md:text-5xl">{project.title}</h1>
        <p className="mt-4 max-w-[40rem] text-lg leading-7 text-ink-2">{project.tagline}</p>
        {project.links.length > 0 ? (
          <div className="mt-6">
            <ProjectLinks links={project.links} />
          </div>
        ) : null}
      </header>

      <nav aria-label="Sections du projet" className="sticky top-0 z-10 -mx-3 mb-10 flex gap-1 overflow-x-auto bg-paper py-2 [scrollbar-width:none]">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-sm text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            {section.label}
          </a>
        ))}
      </nav>

      <div className="flex flex-col gap-16">
        {/* La démo ouvre la page sur toute la largeur : c'est le moment du site, son poster est prioritaire. */}
        <section aria-labelledby="demo">
          <SectionHeading id="demo" title="Démo" meta={demo.available ? formatDuration(demo.durationSeconds) : undefined} />
          <div className="pt-6">
            <DemoPlayer demo={demo} eager sizes="(min-width: 1152px) 1088px, 100vw" />
          </div>
        </section>

        <QuickRead quickRead={project.quickRead} />

        <section aria-labelledby="decisions">
          <SectionHeading
            id="decisions"
            title={decisions.length > 1 ? "Décisions d'archi" : "Décision d'archi"}
            meta={decisions.length > 1 ? `${decisions.length} ADR` : "1 ADR"}
          />
          <div className="flex flex-col gap-6 pt-6">
            {decisions.map((decision) => (
              <DecisionRecord key={decision.ref} decision={decision} />
            ))}
          </div>
        </section>

        <section aria-labelledby="stack">
          <SectionHeading id="stack" title="Stack" />
          <div className="pt-6">
            <StackList stack={project.stack} />
          </div>
        </section>

        <ProjectPager previous={previous} next={next} />
      </div>
    </main>
  );
}
