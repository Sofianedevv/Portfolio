import { en } from "@/data/dictionaries/en";
import { fr } from "@/data/dictionaries/fr";
import type { Dictionary } from "@/data/dictionaries/fr";
import type { Locale } from "@/lib/i18n";

// Séparé de lib/i18n : les composants client importent i18n sans embarquer les dictionnaires complets.
const dictionaries: Record<Locale, Dictionary> = { fr, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
