import { projects } from "@/data/projects";
import type { Project } from "@/types/project";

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

assertValidProjects(projects);

export function getProjects(): readonly Project[] {
  return projects;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function projectHref(slug: string): string {
  return `/projects/${slug}`;
}

/** Voisins dans l'ordre du registre, sans boucler : le premier n'a pas de précédent, le dernier pas de suivant. */
export function getAdjacentProjects(slug: string): { previous: Project | undefined; next: Project | undefined } {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: undefined, next: undefined };
  return { previous: projects[index - 1], next: projects[index + 1] };
}
