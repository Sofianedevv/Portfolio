import type { ProblemId, ProjectLink, ProjectStatus } from "@/types/project";

/**
 * Textes de l'interface. Référence de forme : en.ts doit avoir exactement les mêmes clés (type Dictionary).
 * Données pures (pas de fonctions) : des tranches sont passées aux composants client.
 * Gabarits : {nom} remplacé par fill() ; pluriels : { one, other } choisis par plural().
 */
export const fr = {
  meta: {
    role: "Développeur full-stack",
    description: "Projets, démos vidéo et décisions d'architecture",
  },
  shell: {
    skipLink: "Aller au contenu",
    switchLanguage: { label: "EN", ariaLabel: "Read this page in English" },
    theme: { toDark: "Activer le thème sombre", toLight: "Activer le thème clair" },
  },
  home: {
    prompt: "cat a-propos.md",
    title: "Des applications web métier, de la base de données à l'interface",
    intro:
      "Développeur web full-stack : SaaS métier de bout en bout, en TypeScript, Java ou PHP. Regardez les démos, lisez chaque projet en 30 secondes ou ouvrez ses décisions d'architecture.",
    ctaDemos: "Voir les démos",
    ctaProjects: "Parcourir les projets",
    problemIndex: { label: "Par problème résolu", ariaLabel: "Projets par problème résolu" },
    demos: { title: "Démos", videos: { one: "vidéo", other: "vidéos" }, projectLink: "Projet {title}" },
    projects: "Projets",
  },
  problems: {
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
  } satisfies Record<ProblemId, { label: string; summary: string }>,
  statuses: {
    "en-production": "En production",
    livre: "Livré",
    "en-cours": "En cours",
    archive: "Archivé",
  } satisfies Record<ProjectStatus, string>,
  links: {
    live: "Site en ligne",
    repo: "Code source",
    "case-study": "Étude de cas",
    docs: "Documentation",
  } satisfies Record<ProjectLink["kind"], string>,
  explorer: {
    filterLabel: "Filtrer par problème résolu",
    all: "Tous",
    viewLabel: "Affichage des projets",
    list: "Liste",
    quick: "Lecture rapide",
    quickMeta: "30 s",
    projects: { one: "projet", other: "projets" },
    countOf: "{shown} {noun} sur {total}",
    emptyFor: "Aucun projet « {problem} » pour l'instant",
    empty: "Aucun projet pour l'instant",
    emptyHint: "Les autres catégories contiennent des projets comparables.",
    showAll: "Afficher tous les projets",
    watchDemo: "Voir la démo",
    details: "Décisions d'architecture et détail",
  },
  quickRead: {
    title: "Lecture rapide",
    meta: "30 s",
    context: "Contexte",
    built: "Ce que j'ai construit",
    impact: "Impact",
  },
  project: {
    back: "Projets",
    sectionsLabel: "Sections du projet",
    sections: { demo: "Démo", quickRead: "Lecture rapide", decisions: "Décision d'archi", stack: "Stack" },
    demoMeta: "Bureau et mobile",
    desktop: "Bureau",
    mobile: "Mobile",
    decisions: { one: "Décision d'archi", other: "Décisions d'archi" },
    stack: "Stack",
    pager: { label: "Autres projets", previous: "Projet précédent", next: "Projet suivant", all: "Tous les projets" },
  },
  adr: {
    chosen: "Choix retenu",
    alternatives: "Alternatives écartées",
    tradeoffs: "Compromis et limites assumées",
  },
  player: {
    play: "Lire la démo",
    playLabel: "Lire la démo : {title}, {duration}",
    loading: "Chargement de la vidéo",
    errorTitle: "La vidéo n'a pas pu être chargée",
    errorHint: "Le fichier est indisponible ou la connexion a été interrompue.",
    retry: "Réessayer",
  },
  palette: {
    trigger: "Rechercher",
    dialogLabel: "Palette de commandes",
    inputLabel: "Rechercher un projet, une démo, une section ou une action",
    placeholder: "Projet, démo, section ou action",
    results: "Résultats",
    noResults: "Aucun résultat pour « {query} »",
    keys: { browse: "parcourir", enter: "Entrée", open: "ouvrir", escape: "Échap", close: "fermer" },
    groups: { sections: "Sections", projects: "Projets", demos: "Démos vidéo", actions: "Actions" },
    thisPage: "Cette page",
    home: "Accueil",
    demos: "Démos",
    projects: "Projets",
    demo: "Démo {title}",
    videoKeyword: "vidéo",
    copyLink: "Copier le lien de cette page",
    copyKeywords: "partager url",
    copied: "Lien copié",
    copyRefused: "Copie refusée par le navigateur : copiez l'adresse depuis la barre d'adresse",
    toList: "Passer en vue liste",
    toQuick: "Passer en lecture rapide",
    viewKeywords: "affichage vue 30 s",
    filter: "Filtrer : {problem}",
    filterKeywords: "problème résolu",
    clearFilter: "Retirer le filtre",
    clearKeywords: "tous les projets",
    toDarkTheme: "Passer au thème sombre",
    toLightTheme: "Passer au thème clair",
    themeKeywords: "thème mode nuit jour sombre clair couleurs apparence",
    switchLanguage: "Read in English",
    languageKeywords: "langue anglais english traduction",
  },
};

export type Dictionary = typeof fr;
