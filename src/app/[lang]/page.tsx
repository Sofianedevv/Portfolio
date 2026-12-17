import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProblemIndex } from "@/features/projects/ProblemIndex";
import { ProjectExplorer, ProjectExplorerFallback } from "@/features/projects/ProjectExplorer";
import { DemoGallery } from "@/features/video/DemoGallery";
import { getDictionary } from "@/lib/dictionary";
import { isLocale } from "@/lib/i18n";
import { getProjects } from "@/lib/projects";

export default async function HomePage(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const projects = getProjects(lang);
  const explorerText = { explorer: dict.explorer, problems: dict.problems, quickRead: dict.quickRead };

  return (
    <main id="contenu" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-24 px-6 pb-24 md:px-8">
      <section className="flex flex-col gap-12 pt-16 md:pt-24">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-medium md:text-display">{dict.home.title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-2">{dict.home.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demos"
              className="inline-flex h-10 items-center rounded-control bg-ink px-4 text-sm font-medium text-card transition-colors duration-150 hover:bg-ink/85"
            >
              {dict.home.ctaDemos}
            </a>
            <a
              href="#projets"
              className="inline-flex h-10 items-center rounded-control border border-line-strong bg-card px-4 text-sm font-medium transition-colors duration-150 hover:bg-raised"
            >
              {dict.home.ctaProjects}
            </a>
          </div>
        </div>
        <ProblemIndex projects={projects} locale={lang} t={dict.home.problemIndex} problems={dict.problems} />
      </section>

      <DemoGallery projects={projects} locale={lang} t={dict.home.demos} player={dict.player} />

      <section aria-labelledby="projets">
        <SectionHeading id="projets" title={dict.home.projects} />
        {/* L'URL (filtre, vue) n'est lue que côté client : le HTML statique contient la liste complète. */}
        <Suspense fallback={<ProjectExplorerFallback projects={projects} locale={lang} t={explorerText} />}>
          <ProjectExplorer projects={projects} locale={lang} t={explorerText} />
        </Suspense>
      </section>
    </main>
  );
}
