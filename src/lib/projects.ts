import { projects } from "@/data/projects";
import { projectsEn } from "@/data/projects.en";
import { localePath } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import type { AspectRatio, DemoCopy, Project, ProjectCopy, ProjectDemo } from "@/types/project";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Garde-fou exécuté au chargement : une donnée invalide fait échouer le build au lieu de casser une URL en ligne.
function assertValidProjects(list: readonly Project[]): void {
  const seen = new Set<string>();
  for (const project of list) {
    if (!SLUG_PATTERN.test(project.slug)) {
      throw new Error(`Slug invalide pour ${project.ref} : "${project.slug}"`);
    }
    for (const key of [project.ref, project.slug]) {
      if (seen.has(key)) throw new Error(`Identifiant en double dans src/data/projects.ts : "${key}"`);
      seen.add(key);
    }
  }
}

function localizeDemo<R extends AspectRatio>(demo: ProjectDemo<R>, copy: DemoCopy, where: string): ProjectDemo<R> {
  if (demo.available) {
    if (!("title" in copy)) throw new Error(`${where} : la démo existe, la traduction doit donner title et description`);
    return { ...demo, title: copy.title, description: copy.description };
  }
  if (!("reason" in copy)) throw new Error(`${where} : la démo est absente, la traduction doit donner reason`);
  return { available: false, reason: copy.reason };
}

/** Textes traduits par-dessus le projet source ; même structure (ADR, démos disponibles) exigée. */
function localize(project: Project, copies: Readonly<Record<string, ProjectCopy>>, locale: Locale): Project {
  const copy = copies[project.slug];
  const where = `Traduction ${locale} de ${project.slug}`;
  if (!copy) throw new Error(`${where} manquante`);
  const refs = (decisions: Project["decisions"]) => decisions.map((decision) => decision.ref).join(",");
  if (refs(copy.decisions) !== refs(project.decisions)) {
    throw new Error(`${where} : ADR ${refs(copy.decisions)} au lieu de ${refs(project.decisions)}`);
  }
  return {
    ...project,
    tagline: copy.tagline,
    quickRead: copy.quickRead,
    decisions: copy.decisions,
    demos: {
      desktop: localizeDemo(project.demos.desktop, copy.demos.desktop, `${where}, démo bureau`),
      mobile: localizeDemo(project.demos.mobile, copy.demos.mobile, `${where}, démo mobile`),
    },
  };
}

assertValidProjects(projects);

const byLocale: Record<Locale, readonly Project[]> = {
  fr: projects,
  en: projects.map((project) => localize(project, projectsEn, "en")),
};

export function getProjects(locale: Locale): readonly Project[] {
  return byLocale[locale];
}

export function getProjectBySlug(locale: Locale, slug: string): Project | undefined {
  return byLocale[locale].find((project) => project.slug === slug);
}

export function projectHref(locale: Locale, slug: string): string {
  return localePath(locale, `/projects/${slug}`);
}

/** Voisins dans l'ordre du registre, sans boucler : le premier n'a pas de précédent, le dernier pas de suivant. */
export function getAdjacentProjects(
  locale: Locale,
  slug: string,
): { previous: Project | undefined; next: Project | undefined } {
  const list = byLocale[locale];
  const index = list.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: undefined, next: undefined };
  return { previous: list[index - 1], next: list[index + 1] };
}
