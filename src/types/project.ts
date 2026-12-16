/** Problème métier résolu : axe de filtre principal. L'ordre ici est l'ordre des filtres. */
export const PROBLEM_IDS = [
  "saas-metier",
  "workflow-automatisation",
  "securite-fiabilite",
  "interface-complexe",
] as const;

export type ProblemId = (typeof PROBLEM_IDS)[number];

export type TechId =
  | "nextjs"
  | "react"
  | "typescript"
  | "tailwind"
  | "nodejs"
  | "postgresql"
  | "prisma"
  | "redis"
  | "bullmq"
  | "zod"
  | "playwright"
  | "docker"
  | "tanstack-table";

export type TechLayer = "frontend" | "backend" | "donnees" | "infra" | "qualite";

export type ProjectStatus = "en-production" | "livre" | "en-cours" | "archive";

/** Résumé « Lecture rapide 30 s » pour recruteurs et clients. */
export interface QuickRead {
  context: string;
  built: readonly string[];
  impact: readonly string[];
}

export interface VideoFile {
  src: string;
  type: "video/mp4" | "video/webm";
}

/** Où la vidéo est hébergée. Un fichier direct passe par <video>, le reste par un embed chargé au clic. */
export type VideoSource =
  | { kind: "file"; files: readonly [VideoFile, ...VideoFile[]] }
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; id: string };

export type AspectRatio = "16/9" | "16/10" | "4/3" | "1/1" | "9/16";

export interface DemoVideo {
  title: string;
  description: string;
  /** Image affichée avant lecture, chemin local (/public) ou URL autorisée dans next.config. */
  poster: string;
  aspectRatio: AspectRatio;
  durationSeconds: number;
  source: VideoSource;
  captions?: { src: string; srcLang: string; label: string };
}

/** Une démo existe ou non : dans le second cas on dit pourquoi au lieu d'afficher un lecteur vide. */
export type ProjectDemo =
  | ({ available: true } & DemoVideo)
  | { available: false; reason: string };

/** ADR simplifié : une décision, ce qui a été écarté et ce que ça coûte. */
export interface ArchitectureDecision {
  ref: `ADR-${string}`;
  title: string;
  context: string;
  decision: string;
  alternatives: readonly { option: string; whyNot: string }[];
  tradeoffs: readonly string[];
}

export interface ProjectLink {
  kind: "live" | "repo" | "case-study" | "docs";
  label: string;
  href: `https://${string}`;
}

export interface Project {
  ref: `P-${string}`;
  slug: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  year: number;
  problem: ProblemId;
  quickRead: QuickRead;
  demo: ProjectDemo;
  decisions: readonly [ArchitectureDecision, ...ArchitectureDecision[]];
  stack: readonly TechId[];
  links: readonly ProjectLink[];
}
