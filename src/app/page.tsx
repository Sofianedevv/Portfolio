import { Suspense } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProblemIndex } from "@/features/projects/ProblemIndex";
import { ProjectExplorer, ProjectExplorerFallback } from "@/features/projects/ProjectExplorer";
import { DemoGallery } from "@/features/video/DemoGallery";
import { getProjects } from "@/lib/projects";

export default function HomePage() {
  const projects = getProjects();

  return (
    <main id="contenu" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-24 px-6 pb-24 md:px-8">
      <section className="flex flex-col gap-12 pt-16 md:pt-24">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-medium md:text-display">
            Des applications web métier, de la base de données à l&apos;interface
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-2">
            Développeur web full-stack : SaaS métier de bout en bout, en TypeScript, Java ou PHP. Regardez les démos, lisez chaque projet en 30 secondes ou ouvrez ses décisions d&apos;architecture.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demos"
              className="inline-flex h-10 items-center rounded-control bg-ink px-4 text-sm font-medium text-card transition-colors duration-150 hover:bg-ink/85"
            >
              Voir les démos
            </a>
            <a
              href="#projets"
              className="inline-flex h-10 items-center rounded-control border border-line-strong bg-card px-4 text-sm font-medium transition-colors duration-150 hover:bg-raised"
            >
              Parcourir les projets
            </a>
          </div>
        </div>
        <ProblemIndex projects={projects} />
      </section>

      <DemoGallery projects={projects} />

      <section aria-labelledby="projets">
        <SectionHeading id="projets" title="Projets" />
        {/* L'URL (filtre, vue) n'est lue que côté client : le HTML statique contient la liste complète. */}
        <Suspense fallback={<ProjectExplorerFallback projects={projects} />}>
          <ProjectExplorer projects={projects} />
        </Suspense>
      </section>
    </main>
  );
}
