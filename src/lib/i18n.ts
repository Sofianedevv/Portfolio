/** Langues du site. Le français, langue par défaut, n'a pas de préfixe d'URL ; les autres sont sous /<locale>. */
export const LOCALES = ["fr", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fr";

/** Valeur venue de l'URL : liste blanche. */
export function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** Chemin sans langue ("/", "/projects/x") → chemin public de la langue ("/en", "/en/projects/x"). */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Chemin public → { langue, chemin sans langue }. Inverse de localePath. */
export function splitLocalePath(pathname: string): { locale: Locale; path: string } {
  const [, first = "", ...rest] = pathname.split("/");
  if (first !== DEFAULT_LOCALE && isLocale(first)) {
    return { locale: first, path: `/${rest.join("/")}` };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** "Projet {title}" + { title: "Telio" } → "Projet Telio". Une clé absente reste visible telle quelle. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Règles de pluriel de la langue : en français 0 et 1 sont au singulier, en anglais seul 1 l'est. */
export function plural(locale: Locale, count: number, forms: { one: string; other: string }): string {
  return new Intl.PluralRules(locale).select(count) === "one" ? forms.one : forms.other;
}
