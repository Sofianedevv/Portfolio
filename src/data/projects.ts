import type { Project } from "@/types/project";

// L'ordre ici est l'ordre d'affichage.
// Vidéos : deux formats par projet (desktop 16/9 ou 16/10, mobile 9/16 ou 9/19.5), fichiers dans /public/demos
// ou hébergeur (YouTube, Vimeo, CDN). Un format sans vidéo garde son encart avec une raison.
export const projects: readonly Project[] = [
  {
    ref: "P-01",
    slug: "telio-artisans",
    title: "Telio",
    tagline: "Devis, suivi de chantier et facturation pour les artisans du bâtiment, du premier devis au paiement",
    status: "en-production",
    year: 2026,
    problem: "saas-metier",
    quickRead: {
      context:
        "Projet personnel. Un plombier, un électricien ou un maçon passe ses soirées sur l'administratif : devis sous Word avec plusieurs taux de TVA (20 %, 10 %, 5,5 %), acomptes relancés par SMS, photos de chantier perdues dans le téléphone, factures ressaisies depuis le devis. Erreurs d'arrondi et acomptes oubliés coûtent de l'argent, et les échanges avec le client sont éparpillés.",
      built: [
        "Devis et factures : main-d'œuvre et fournitures, remises, plusieurs taux de TVA, catalogue de prestations ; facture générée depuis le devis avec l'acompte déduit, avoirs, numérotation continue, PDF Factur-X (EN 16931) envoyés à une Plateforme Agréée",
        "Portail client par lien signé : le client consulte le devis, le signe ou le refuse, paie l'acompte par carte et télécharge ses PDF",
        "Terrain : interventions planifiées, journal de chantier, photos avant/après, procès-verbal de réception signé",
        "Équipe : rôles patron et compagnon, invitations par e-mail, connexion Google ; démo en un clic sur une organisation jetable, purgée après 24 h",
      ],
      impact: [
        "En ligne, sans utilisateurs réels : pas de chiffres d'usage",
        "CI complète : lint, typecheck, tests unitaires et e2e, migrations vérifiées sur une base vierge",
        "Tests e2e qui vérifient l'isolation entre organisations",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Du devis à la facture",
        description:
          "Le patron crée un devis à plusieurs taux de TVA, le client le signe et paie l'acompte sur le portail, puis la facture Factur-X sort avec l'acompte déduit.",
        poster: "/demos/telio-poster.png",
        aspectRatio: "16/9",
        durationSeconds: 200,
        // Une seule source active : YouTube (id = la partie après v=) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "REMPLACER_ID" },
        source: { kind: "file", files: [{ src: "/demos/telio-bureau.mp4", type: "video/mp4" }] },
      },
      mobile: {
        available: true,
        title: "Sur le chantier",
        description:
          "Un compagnon ouvre son intervention, ajoute des photos avant/après et fait signer le procès-verbal de réception.",
        poster: "/demos/telio-mobile.png",
        aspectRatio: "9/19.5",
        durationSeconds: 223,
        // Une seule source active : YouTube (id = la partie après v=, ou après shorts/) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "REMPLACER_ID" },
        source: { kind: "file", files: [{ src: "/demos/telio-mobile.mp4", type: "video/mp4" }] },
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Stocker tous les montants en entiers",
        context:
          "Un devis artisan combine remise par ligne, remise globale et TVA ventilée par taux. En flottants, des écarts d'un centime apparaissent entre l'aperçu du formulaire et le PDF : inacceptable sur une facture légale.",
        decision:
          "Centimes pour l'argent, points de base pour les taux et remises (2000 = 20 %), millièmes pour les quantités, arrondis en BigInt. Le calcul vit dans un package partagé par le front et l'API ; l'API recalcule toujours les totaux au lieu de faire confiance au client.",
        alternatives: [
          {
            option: "Type Decimal de PostgreSQL/Prisma avec decimal.js",
            whyNot: "Une dépendance de plus, à sérialiser entre front et back, sans le même type des deux côtés",
          },
          {
            option: "Calcul côté serveur uniquement",
            whyNot: "L'aperçu en direct du formulaire aurait demandé un aller-retour réseau à chaque frappe",
          },
        ],
        tradeoffs: [
          "Conversion à chaque saisie et à chaque affichage (2,5 m² devient 2500) : risque de bug d'unité aux frontières",
          "Schémas Zod et interface doivent formater partout",
          "Code moins lisible pour un nouveau développeur",
        ],
      },
    ],
    stack: [
      "nextjs",
      "react",
      "typescript",
      "tailwind",
      "react-hook-form",
      "zod",
      "nestjs",
      "prisma",
      "postgresql",
      "stripe",
      "resend",
      "b2brouter",
      "cloudflare-r2",
      "vitest",
      "docker",
      "render",
      "github-actions",
    ],
    links: [
      { kind: "live", label: "Site en ligne", href: "https://telio-web.vercel.app" },
      { kind: "repo", label: "Code source", href: "https://github.com/Sofianedevv/chantierflow" },
    ],
  },
  {
    ref: "P-02",
    slug: "cloze-audit-contrats",
    title: "Cloze",
    tagline: "Audit de contrats par IA : chaque clause à risque cite sa ligne exacte du PDF, vérifiée avant affichage",
    status: "en-cours",
    year: 2026,
    problem: "securite-fiabilite",
    quickRead: {
      context:
        "Relire un contrat pour trouver les clauses à risque (responsabilité illimitée, résiliation…) prend du temps, et les outils d'IA généralistes peuvent inventer ou déformer une clause. Sans source vérifiable, on ne peut pas se fier à leur réponse sur un document juridique. Cloze est pensé comme un SaaS multi-organisation pour les équipes qui relisent des contrats.",
      built: [
        "Ingestion PDF et DOCX asynchrone : découpage par page et par section, embeddings stockés dans pgvector",
        "Analyse en sortie structurée validée (jusqu'à 3 tentatives de réparation) ; chaque citation est contrôlée côté serveur (distance d'édition, seuil 0,85) et marquée vérifiée ou non ; règles de risque propres à chaque organisation",
        "Questions-réponses en streaming (SSE) sur une recherche hybride, 70 % vectorielle et 30 % plein texte, en une seule requête SQL ; sans passage pertinent dans le contrat, l'assistant refuse de répondre sans appeler le modèle",
        "Visionneuse PDF synchronisée : un clic sur une citation ouvre la bonne page et surligne le passage",
      ],
      impact: [
        "Pas encore déployé : aucun utilisateur ni métrique d'usage",
        "Une analyse complète prend environ 14 s et coûte environ 0,023 $ avec gpt-4.1",
        "Sur un contrat de test, gpt-4.1-mini a manqué 5 fois sur 5 une clause de responsabilité illimitée ; gpt-4.1 l'a trouvée 2 fois sur 2, toutes citations vérifiées",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Du PDF aux clauses à risque",
        description:
          "Un contrat est téléversé puis analysé ; un clic sur une citation surligne le passage dans le PDF.",
        poster: "/demos/cloze-poster.png",
        aspectRatio: "16/9",
        durationSeconds: 174,
        // Une seule source active : YouTube (id = la partie après v=) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "W66_d_cwmpM" },
        source: { kind: "file", files: [{ src: "/demos/cloze-bureau.mp4", type: "video/mp4" }] },
      },
      mobile: {
        available: true,
        title: "Consulter un audit en déplacement",
        description: "Les clauses à risque et leurs citations, consultées depuis un téléphone.",
        poster: "/demos/cloze-mobile.png",
        aspectRatio: "9/19.5",
        durationSeconds: 103,
        // Une seule source active : YouTube (id = la partie après v=, ou après shorts/) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "55g4pvkbWU8" },
        source: { kind: "file", files: [{ src: "/demos/cloze-mobile.mp4", type: "video/mp4" }] },
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Vérifier chaque citation de l'IA côté serveur avant de l'afficher",
        context:
          "Sur un document juridique, une citation inventée est pire qu'une absence de réponse. Un LLM paraphrase, invente parfois, et peut renvoyer un identifiant de passage qui n'existe pas, voire qui appartient à une autre organisation.",
        decision:
          "Chaque citation est contrôlée de façon déterministe par le serveur (normalisation et distance d'édition) avant d'atteindre l'utilisateur. Le modèle ne fournit aucun champ de confiance : statut, sévérité et numéro de page sont recalculés par le code.",
        alternatives: [
          {
            option: "Demander au modèle un score de confiance",
            whyNot: "Le modèle se juge lui-même : le score n'est pas fiable",
          },
          {
            option: "Mode JSON Schema natif d'OpenAI",
            whyNot: "Lie le schéma à un fournisseur ; records Java, BeanOutputConverter et Jakarta Validation à la place",
          },
          {
            option: "RAG pour l'analyse complète",
            whyNot: "Une recherche peut rater une clause : le contrat entier part dans un seul prompt",
          },
        ],
        tradeoffs: [
          "La taille du contrat est bornée par la fenêtre de contexte : au-delà de 200 000 tokens, l'analyse est refusée",
          "Chaque tentative de réparation repaie le prompt entier",
          "Une paraphrase correcte du modèle peut ressortir non vérifiée",
          "Passage à gpt-4.1, environ 5 fois plus cher que la version mini",
        ],
      },
    ],
    stack: ["angular", "typescript", "java", "spring-boot", "spring-ai", "postgresql", "pgvector", "openai", "junit", "testcontainers", "playwright", "docker"],
    links: [{ kind: "repo", label: "Code source", href: "https://github.com/Sofianedevv/Cloze" }],
  },
  {
    ref: "P-03",
    slug: "retro-rent-car",
    title: "Retro rent car",
    tagline: "Location de voitures, motos et vans de collection : réservation, paiement Stripe et back-office",
    status: "livre",
    year: 2025,
    problem: "saas-metier",
    quickRead: {
      context:
        "Projet de formation mené à 4 développeurs. Louer un véhicule de collection pour un mariage, un tournage ou une balade se fait souvent par téléphone ou par e-mail, sans voir les disponibilités. Il fallait un catalogue où le client voit les dates libres, réserve et paie seul, et où le loueur gère sa flotte et ses réservations au même endroit.",
      built: [
        "Réservation avec dates bloquées : le calendrier désactive les périodes déjà prises et le prix total, options comprises, se calcule en direct",
        "Paiement Stripe Checkout et webhook : la réservation payée passe en « confirmée », la facture PDF est générée et l'e-mail de confirmation envoyé",
        "Catalogue de voitures, motos et vans avec filtres avancés, avis notés, favoris, notifications et véhicules similaires",
        "Back-office : tableau de bord, gestion des véhicules et catégories, des utilisateurs (rôles, bannissement) et des statuts de réservation",
      ],
      impact: [
        "Projet de formation sans clients réels : pas de chiffres d'usage",
        "Déploiement automatique sur VPS par GitHub Actions à chaque push sur main",
        "Tests unitaires (filtres, calcul de durée) et test fonctionnel du parcours de réservation",
        "Travail à 4 développeurs avec branches par personne et pull requests",
      ],
    },
    demos: {
      desktop: {
        available: true,
        title: "Réserver un véhicule, puis le gérer côté admin",
        description: "Le parcours client de réservation, puis le parcours administrateur dans le back-office.",
        poster: "/demos/rcr-mobile.png",
        aspectRatio: "16/9",
        durationSeconds: 353,
        // Une seule source active : YouTube (id = la partie après v=) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "REMPLACER_ID" },
        source: { kind: "file", files: [{ src: "/demos/rcr-bureau.mp4", type: "video/mp4" }] },
      },
      mobile: {
        available: true,
        title: "Réserver depuis un téléphone",
        description: "Le parcours client sur un écran de téléphone.",
        poster: "/demos/rcr-poster.png",
        aspectRatio: "9/19.5",
        durationSeconds: 183,
        // Une seule source active : YouTube (id = la partie après v=, ou après shorts/) ou MP4 (fichier dans public/demos/).
        // source: { kind: "youtube", id: "REMPLACER_ID" },
        source: { kind: "file", files: [{ src: "/demos/rcr-mobile.mp4", type: "video/mp4" }] },
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Modéliser trois types de véhicules avec l'héritage Doctrine JOINED",
        context:
          "Voitures, motos et vans partagent l'essentiel (marque, modèle, année, prix, images, options, avis, réservations), mais chaque type a ses propres champs, comme le type de moto ou les caractéristiques d'un van.",
        decision:
          "Une table Vehicle commune et des tables filles Car, Motorcycle et Van. Réservations, favoris et avis pointent tous vers Vehicle : une seule relation au lieu de trois.",
        alternatives: [
          {
            option: "Une seule table pour tous les types (single table)",
            whyNot: "Beaucoup de colonnes vides selon le type, et pas de NOT NULL possible sur les champs propres à un type",
          },
          {
            option: "Trois entités indépendantes",
            whyNot: "Relations de réservation, d'avis et de favoris triplées, avec toute la logique autour",
          },
        ],
        tradeoffs: [
          "Une jointure à chaque lecture d'un véhicule",
          "Les filtres sont écrits une fois par type (voitures, motos, vans)",
          "Ajouter un type de véhicule demande une migration et une modification du DiscriminatorMap",
        ],
      },
    ],
    stack: ["php", "symfony", "doctrine", "mysql", "twig", "tailwind", "stimulus", "stripe", "dompdf", "phpunit", "github-actions"],
    links: [{ kind: "repo", label: "Code source", href: "https://github.com/Sofianedevv/Retro-car-rent" }],
  },
];
