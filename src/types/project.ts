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
  | "zod"
  | "playwright"
  | "docker"
  | "php"
  | "symfony"
  | "doctrine"
  | "mysql"
  | "twig"
  | "stimulus"
  | "stripe"
  | "dompdf"
  | "phpunit"
  | "github-actions"
  | "angular"
  | "java"
  | "spring-boot"
  | "spring-ai"
  | "pgvector"
  | "openai"
  | "junit"
  | "testcontainers"
  | "nestjs"
  | "react-hook-form"
  | "vitest"
  | "resend"
  | "b2brouter"
  | "cloudflare-r2"
  | "render";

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

/** Capture d'écran d'ordinateur. */
export type DesktopRatio = "16/9" | "16/10";
/** Capture de téléphone : 9/16 (recadrée) ou 9/19.5 (écran entier d'un smartphone récent). */
export type MobileRatio = "9/16" | "9/19.5";
export type AspectRatio = DesktopRatio | MobileRatio;

export interface DemoVideo<R extends AspectRatio = AspectRatio> {
  title: string;
  description: string;
  /** Image affichée avant lecture, chemin local (/public) ou URL autorisée dans next.config. */
  poster: string;
  aspectRatio: R;
  durationSeconds: number;
  source: VideoSource;
  captions?: { src: string; srcLang: string; label: string };
}

/** Une démo existe ou non : dans le second cas on dit pourquoi au lieu d'afficher un lecteur vide. */
export type ProjectDemo<R extends AspectRatio = AspectRatio> =
  | ({ available: true } & DemoVideo<R>)
  | { available: false; reason: string };

/** Chaque projet montre le même parcours sur ordinateur et sur téléphone ; le ratio empêche d'inverser les deux. */
export interface ProjectDemos {
  desktop: ProjectDemo<DesktopRatio>;
  mobile: ProjectDemo<MobileRatio>;
}

/** ADR simplifié : une décision, ce qui a été écarté et ce que ça coûte. */
export interface ArchitectureDecision {
  ref: `ADR-${string}`;
  title: string;
  context: string;
  decision: string;
  alternatives: readonly { option: string; whyNot: string }[];
  tradeoffs: readonly string[];
}

/** Le libellé affiché vient du dictionnaire de la langue, à partir de kind. */
export interface ProjectLink {
  kind: "live" | "repo" | "case-study" | "docs";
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
  demos: ProjectDemos;
  decisions: readonly [ArchitectureDecision, ...ArchitectureDecision[]];
  stack: readonly TechId[];
  links: readonly ProjectLink[];
}

/** Textes d'une démo dans une autre langue : mêmes cas que ProjectDemo (vidéo ou raison d'absence). */
export type DemoCopy = Pick<DemoVideo, "title" | "description"> | { reason: string };

/**
 * Textes d'un projet dans une autre langue que celle de data/projects.ts.
 * Tout le reste (slug, vidéos, stack, liens…) est commun et n'est écrit qu'une fois.
 */
export interface ProjectCopy {
  tagline: string;
  quickRead: QuickRead;
  demos: { desktop: DemoCopy; mobile: DemoCopy };
  decisions: Project["decisions"];
}
