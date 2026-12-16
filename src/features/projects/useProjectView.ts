"use client";

import { useSearchParams } from "next/navigation";
import { PROBLEM_PARAM, QUICK_VIEW, VIEW_PARAM, parseProblem } from "@/lib/project-filters";
import type { ProblemId } from "@/types/project";

/**
 * État de la vue projets, stocké dans l'URL pour qu'un lien filtré soit partageable.
 * replaceState : pas d'aller-retour serveur et pas d'entrée d'historique par clic de filtre.
 */
export function useProjectView() {
  const searchParams = useSearchParams();

  function update(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }

  return {
    problem: parseProblem(searchParams.get(PROBLEM_PARAM)),
    quick: searchParams.get(VIEW_PARAM) === QUICK_VIEW,
    setProblem: (problem: ProblemId | null) => update(PROBLEM_PARAM, problem),
    setQuick: (quick: boolean) => update(VIEW_PARAM, quick ? QUICK_VIEW : null),
  };
}

export type ProjectView = ReturnType<typeof useProjectView>;
