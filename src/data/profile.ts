// Le rôle affiché est traduit : voir meta.role dans data/dictionaries.

export type SocialId = "github" | "linkedin";

export type SocialLink = {
  id: SocialId;
  /** Nom de marque, identique dans toutes les langues. */
  name: string;
  /** Identifiant visible sous le nom du site (ex. Sofianedevv). */
  display: string;
  href: `https://${string}`;
};

export const profile = {
  name: "Sofiane Chadili",
  email: "sofiane.chadili1@gmail.com",
  // Format international : lisible en France comme à l'étranger ; href au format E.164 pour tel:.
  phone: { display: "+33 7 78 72 98 56", href: "tel:+33778729856" },
  socials: [
    { id: "github", name: "GitHub", display: "Sofianedevv", href: "https://github.com/Sofianedevv" },
    {
      id: "linkedin",
      name: "LinkedIn",
      display: "Sofiane Chadili",
      href: "https://www.linkedin.com/in/sofiane-chadili-concepteur-developpeur-applications/",
    },
  ] satisfies SocialLink[],
} as const;
