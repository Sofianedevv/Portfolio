import { fill, plural } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import type { ProblemId, Project } from "@/types/project";

/** Paramètres d'URL de la vue projets (partagés par le serveur et le client). */
export const PROBLEM_PARAM = "probleme";
export const VIEW_PARAM = "vue";
export const QUICK_VIEW = "rapide";

/** Catégories proposées à l'écran (bande d'accueil, filtres, palette) ; les autres restent dans le modèle, sans projet. */
export const VISIBLE_PROBLEMS = ["saas-metier", "securite-fiabilite"] as const satisfies readonly ProblemId[];

/** Valeur venue de l'URL : tout ce qui n'est pas une catégorie connue vaut « aucun filtre ». */
export function parseProblem(value: string | null): ProblemId | null {
  return VISIBLE_PROBLEMS.find((id) => id === value) ?? null;
}

export function filterByProblem(projects: readonly Project[], problem: ProblemId | null): readonly Project[] {
  return problem ? projects.filter((project) => project.problem === problem) : projects;
}

export function countProjects(projects: readonly Project[], problem: ProblemId | null): number {
  return filterByProblem(projects, problem).length;
}

/** "3 projets" sans filtre, "1 projet sur 3" avec ; libellés et pluriel de la langue. */
export function formatProjectCount(
  shown: number,
  total: number,
  locale: Locale,
  t: { projects: { one: string; other: string }; countOf: string },
): string {
  if (shown === total) return `${total} ${plural(locale, total, t.projects)}`;
  return fill(t.countOf, { shown, noun: plural(locale, shown, t.projects), total });
}
