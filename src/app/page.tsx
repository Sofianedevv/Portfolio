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
      <section className="grid gap-12 pt-16 md:pt-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
        <div>
          <h1 className="text-4xl leading-[1.08] font-medium tracking-[-0.02em] md:text-5xl">
            Des applications web métier, de la base de données à l&apos;interface
          </h1>
          <p className="mt-6 max-w-[36rem] text-lg leading-7 text-ink-2">
            Développeur web full-stack : SaaS sur mesure, automatisation de processus, traçabilité et interfaces
            denses. Regardez les démos, lisez chaque projet en 30 secondes ou ouvrez ses décisions d&apos;architecture.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demos"
              className="inline-flex h-11 items-center rounded-lg bg-ink px-5 text-sm font-medium text-card transition-colors duration-150 hover:bg-ink/90"
            >
              Voir les démos
            </a>
            <a
              href="#projets"
              className="inline-flex h-11 items-center rounded-lg border border-line bg-card px-5 text-sm font-medium transition-colors duration-150 hover:bg-raised"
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
