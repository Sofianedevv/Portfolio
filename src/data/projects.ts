import type { Project } from "@/types/project";

// Données d'exemple : remplace chaque entrée par un vrai projet. L'ordre ici est l'ordre d'affichage.
// Vidéos : deux formats par projet (desktop 16/9 ou 16/10, mobile 9/16 ou 9/19.5), fichiers dans /public/demos
// ou hébergeur (YouTube, Vimeo, CDN). Un format sans vidéo garde son encart avec une raison.
export const projects: readonly Project[] = [
  {
    ref: "P-01",
    slug: "atelier-planification",
    title: "Atelier",
    tagline: "Planification des interventions pour un réseau de 140 techniciens",
    status: "en-production",
    year: 2026,
    problem: "saas-metier",
    quickRead: {
      context:
        "Un réseau de maintenance planifiait ses interventions sur tableur partagé, agence par agence, sans vue sur la charge réelle des techniciens.",
      built: [
        "Planning hebdomadaire par équipe avec glisser-déposer et détection des conflits",
        "Espace multi-agences avec droits par rôle (planificateur, technicien, direction)",
        "Application mobile web pour la clôture d'intervention sur le terrain",
      ],
      impact: [
        "Temps de planification hebdomadaire passé de 6 h à 1 h 30 par agence",
        "12 agences migrées en 4 mois, tableurs partagés abandonnés",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Replanifier une semaine après une absence",
        description:
          "Un technicien est absent : ses interventions sont redistribuées et les conflits signalés avant validation.",
        poster: "/demos/atelier-poster.svg",
        aspectRatio: "16/9",
        durationSeconds: 102,
        source: {
          kind: "file",
          files: [{ src: "/demos/atelier.mp4", type: "video/mp4" }],
        },
      },
      mobile: { available: false, reason: "Version mobile en cours de montage" },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Isolation des données entre agences clientes",
        context:
          "Chaque client possède plusieurs agences. Une fuite de données entre clients serait rédhibitoire, mais l'équipe ne peut pas opérer une base par client.",
        decision:
          "Une base PostgreSQL partagée, une colonne tenant_id sur chaque table et des politiques Row Level Security appliquées par la base.",
        alternatives: [
          {
            option: "Une base par client",
            whyNot: "Migrations et sauvegardes multipliées par le nombre de clients pour une équipe de deux",
          },
          {
            option: "Filtrage uniquement dans le code applicatif",
            whyNot: "Un seul oubli de clause WHERE suffit à exposer un autre client",
          },
        ],
        tradeoffs: [
          "Chaque connexion doit positionner le tenant courant, ce qui complique le pooling",
          "Les requêtes d'administration transverses passent par un rôle dédié, audité",
        ],
      },
    ],
    stack: ["nextjs", "typescript", "postgresql", "prisma", "tailwind", "playwright"],
    links: [{ kind: "case-study", label: "Étude de cas", href: "https://atelier.example.com" }],
  },
  {
    ref: "P-02",
    slug: "relais-factures",
    title: "Relais",
    tagline: "Traitement automatique des factures fournisseurs, de la boîte mail à la comptabilité",
    status: "livre",
    year: 2025,
    problem: "workflow-automatisation",
    quickRead: {
      context:
        "Le service comptable ressaisissait environ 900 factures par mois reçues par e-mail, avec des relances fournisseurs fréquentes pour des pièces perdues.",
      built: [
        "Ingestion des e-mails, extraction des montants et rapprochement avec les bons de commande",
        "File de validation pour les seuls cas ambigus, avec l'écart expliqué",
        "Export quotidien vers le logiciel comptable et journal de chaque étape",
      ],
      impact: [
        "78 % des factures traitées sans intervention humaine",
        "Délai moyen de comptabilisation ramené de 9 à 2 jours",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Une facture du mail jusqu'à l'export",
        description:
          "Réception, extraction, rapprochement avec la commande, puis export : le parcours complet d'une facture.",
        poster: "/demos/relais-poster.svg",
        aspectRatio: "16/9",
        durationSeconds: 128,
        // Remplace par l'identifiant de ta vidéo YouTube (la partie après v=).
        source: { kind: "youtube", id: "REMPLACER_ID" },
      },
      mobile: { available: false, reason: "Version mobile en cours de montage" },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Orchestration des étapes de traitement",
        context:
          "Chaque facture traverse cinq étapes dont certaines appellent des services externes lents ou instables. Une étape échouée ne doit ni bloquer les autres ni se perdre.",
        decision:
          "Une file de jobs BullMQ sur Redis, une file par étape, avec reprises exponentielles et un état persistant en base.",
        alternatives: [
          {
            option: "Tâches cron toutes les 5 minutes",
            whyNot: "Pas de reprise fine par facture et des traitements qui se chevauchent sous charge",
          },
          {
            option: "Moteur de workflow Temporal",
            whyNot: "Puissant mais une infrastructure de plus à opérer pour un volume modeste",
          },
        ],
        tradeoffs: [
          "Redis devient une dépendance critique, sauvegardé et surveillé",
          "Le suivi bout en bout repose sur l'état en base plutôt que sur l'outil de files",
        ],
      },
    ],
    stack: ["nodejs", "typescript", "bullmq", "redis", "postgresql", "zod", "docker"],
    links: [],
  },
  {
    ref: "P-03",
    slug: "sentinelle-audit",
    title: "Sentinelle",
    tagline: "Journal d'audit infalsifiable et alertes d'accès pour une plateforme RH",
    status: "en-production",
    year: 2025,
    problem: "securite-fiabilite",
    quickRead: {
      context:
        "Une plateforme RH devait prouver, pour un audit de conformité, qui avait consulté quels dossiers salariés et quand.",
      built: [
        "Journal d'audit en ajout seul, chaque entrée chaînée à la précédente par un hash",
        "Alertes sur les consultations inhabituelles (volume, horaires, périmètre)",
        "Export signé pour les auditeurs, vérifiable hors de la plateforme",
      ],
      impact: [
        "Audit de conformité passé sans réserve sur la traçabilité",
        "Temps de réponse à une demande d'accès passé de 3 jours à 20 minutes",
      ],
    },
    demos: {
      desktop: { available: false, reason: "Projet sous accord de confidentialité : démo disponible sur demande, en visio" },
      mobile: { available: false, reason: "Projet sous accord de confidentialité : démo disponible sur demande, en visio" },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Garantir qu'une entrée du journal n'a pas été modifiée",
        context:
          "Un administrateur de base de données ne doit pas pouvoir effacer ou réécrire une trace sans que ce soit détectable.",
        decision:
          "Table PostgreSQL en ajout seul (droits UPDATE et DELETE retirés) et chaînage SHA-256 de chaque entrée avec la précédente.",
        alternatives: [
          {
            option: "Service de journalisation externe managé",
            whyNot: "Données RH hors de l'hébergement imposé par le client",
          },
          {
            option: "Blockchain privée",
            whyNot: "Complexité sans bénéfice face à un chaînage vérifiable dans une seule base",
          },
        ],
        tradeoffs: [
          "Les écritures du journal sont sérialisées, ce qui plafonne le débit",
          "Une vérification complète de la chaîne prend plusieurs minutes et tourne la nuit",
        ],
      },
    ],
    stack: ["nodejs", "typescript", "postgresql", "zod", "docker"],
    links: [],
  },
  {
    ref: "P-04",
    slug: "grille-pilotage",
    title: "Grille",
    tagline: "Tableau de pilotage de 40 000 lignes de stock, filtrable et éditable en place",
    status: "en-cours",
    year: 2026,
    problem: "interface-complexe",
    quickRead: {
      context:
        "Les acheteurs d'un distributeur pilotaient le stock dans un export Excel de 40 000 lignes, régénéré chaque matin et déjà périmé à midi.",
      built: [
        "Tableau virtualisé avec filtres combinés, colonnes figées et édition en place",
        "Vues enregistrées et partageables par lien",
        "Navigation entièrement au clavier, pensée pour un usage de plusieurs heures par jour",
      ],
      impact: [
        "Affichage d'une vue filtrée en moins de 200 ms sur 40 000 lignes",
        "Export Excel du matin supprimé pour l'équipe pilote de 8 acheteurs",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Filtrer, corriger et partager une vue",
        description:
          "Trois filtres combinés, deux quantités corrigées au clavier, puis la vue partagée par lien.",
        poster: "/demos/grille-poster.svg",
        aspectRatio: "16/9",
        durationSeconds: 74,
        source: {
          kind: "file",
          files: [{ src: "/demos/grille.mp4", type: "video/mp4" }],
        },
      },
      mobile: { available: false, reason: "Version mobile en cours de montage" },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Où filtrer 40 000 lignes",
        context:
          "Les acheteurs combinent souvent quatre ou cinq filtres et attendent un résultat immédiat, y compris sur des postes modestes.",
        decision:
          "Filtrage et tri côté serveur dans PostgreSQL avec index ciblés, rendu virtualisé côté client avec TanStack Table.",
        alternatives: [
          {
            option: "Charger toutes les lignes et filtrer dans le navigateur",
            whyNot: "12 Mo au chargement et une interface qui se fige sur les postes les plus lents",
          },
          {
            option: "Grille commerciale clé en main",
            whyNot: "Licence par poste et personnalisation de l'édition trop limitée",
          },
        ],
        tradeoffs: [
          "Chaque changement de filtre fait un aller-retour serveur, compensé par un débounce de 150 ms",
          "Les index doivent suivre les filtres réellement utilisés, revus chaque mois",
        ],
      },
    ],
    stack: ["react", "typescript", "tanstack-table", "nodejs", "postgresql", "tailwind"],
    links: [{ kind: "docs", label: "Notes de conception", href: "https://grille.example.com/notes" }],
  },
];
