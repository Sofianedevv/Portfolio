import type { ProblemId } from "@/types/project";

export const problems = {
  "saas-metier": {
    label: "SaaS métier",
    summary: "Outils sur mesure pour une activité précise, multi-clients",
  },
  "workflow-automatisation": {
    label: "Workflow & automatisation",
    summary: "Processus manuels remplacés par des chaînes fiables",
  },
  "securite-fiabilite": {
    label: "Sécurité & fiabilité",
    summary: "Traçabilité, contrôle d'accès et reprise sur incident",
  },
  "interface-complexe": {
    label: "Interface complexe",
    summary: "Écrans denses où la donnée doit rester lisible",
  },
} as const satisfies Record<ProblemId, { label: string; summary: string }>;
