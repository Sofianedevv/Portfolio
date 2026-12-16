import { PROBLEM_IDS } from "@/types/project";
import type { ProblemId, Project } from "@/types/project";

/** Paramètres d'URL de la vue projets (partagés par le serveur et le client). */
export const PROBLEM_PARAM = "probleme";
export const VIEW_PARAM = "vue";
export const QUICK_VIEW = "rapide";

/** Valeur venue de l'URL : tout ce qui n'est pas une catégorie connue vaut « aucun filtre ». */
export function parseProblem(value: string | null): ProblemId | null {
  return PROBLEM_IDS.find((id) => id === value) ?? null;
}

export function filterByProblem(projects: readonly Project[], problem: ProblemId | null): readonly Project[] {
  return problem ? projects.filter((project) => project.problem === problem) : projects;
}

export function countProjects(projects: readonly Project[], problem: ProblemId | null): number {
  return filterByProblem(projects, problem).length;
}

export function formatProjectCount(shown: number, total: number): string {
  const noun = (n: number) => (n > 1 ? "projets" : "projet");
  return shown === total ? `${total} ${noun(total)}` : `${shown} ${noun(shown)} sur ${total}`;
}
