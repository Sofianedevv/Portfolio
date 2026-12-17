import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";
import { DemoPlayer } from "./DemoPlayer";

/** Démos bureau : une mise en avant à gauche, les autres empilées à droite. Seuls les posters se chargent. */
export function DemoGallery({ projects }: { projects: readonly Project[] }) {
  const withDemo = projects.filter((project) => project.demos.desktop.available);
  const [featured, ...others] = withDemo;
  if (!featured) return null;

  return (
    <section aria-labelledby="demos">
      <SectionHeading id="demos" title="Démos" meta={`${withDemo.length} vidéos`} />
      <div className="grid gap-10 pt-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
        <DemoItem project={featured} eager />
        {others.length > 0 ? (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
            {others.map((project) => (
              <DemoItem key={project.ref} project={project} compact />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DemoItem({ project, eager = false, compact = false }: { project: Project; eager?: boolean; compact?: boolean }) {
  return (
    <div className="reveal">
      <DemoPlayer demo={project.demos.desktop} eager={eager} compact={compact} />
      <ArrowLink href={projectHref(project.slug)} className="mt-2">
        <RefCode>{project.ref}</RefCode>
        Projet {project.title}
      </ArrowLink>
    </div>
  );
}
