import { ArrowLink } from "@/components/ui/ArrowLink";
import { RefCode } from "@/components/ui/RefCode";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries/fr";
import { fill, plural } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { projectHref } from "@/lib/projects";
import type { Project } from "@/types/project";
import { DemoPlayer } from "./DemoPlayer";

/** Démos bureau : une mise en avant à gauche, les autres empilées à droite. Seuls les posters se chargent. */
interface GalleryText {
  locale: Locale;
  t: Dictionary["home"]["demos"];
  player: Dictionary["player"];
}

export function DemoGallery({ projects, ...text }: { projects: readonly Project[] } & GalleryText) {
  const { locale, t } = text;
  const withDemo = projects.filter((project) => project.demos.desktop.available);
  const [featured, ...others] = withDemo;
  if (!featured) return null;

  return (
    <section aria-labelledby="demos">
      <SectionHeading id="demos" title={t.title} meta={`${withDemo.length} ${plural(locale, withDemo.length, t.videos)}`} />
      <div className="grid gap-10 pt-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
        <DemoItem project={featured} {...text} eager />
        {others.length > 0 ? (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
            {others.map((project) => (
              <DemoItem key={project.ref} project={project} {...text} compact />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DemoItem({
  project,
  locale,
  t,
  player,
  eager = false,
  compact = false,
}: { project: Project; eager?: boolean; compact?: boolean } & GalleryText) {
  return (
    <div className="reveal">
      <DemoPlayer demo={project.demos.desktop} t={player} eager={eager} compact={compact} />
      <ArrowLink href={projectHref(locale, project.slug)} className="mt-2">
        <RefCode>{project.ref}</RefCode>
        {fill(t.projectLink, { title: project.title })}
      </ArrowLink>
    </div>
  );
}
