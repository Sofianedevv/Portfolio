export interface Searchable {
  label: string;
  keywords?: string;
}

/** Casse et accents ignorés : « decision » trouve « Décision ». */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Chaque mot de la requête doit apparaître dans le libellé ou les mots-clés. L'ordre d'origine (par groupe) est conservé. */
export function searchCommands<T extends Searchable>(items: readonly T[], query: string): readonly T[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return items;
  return items.filter((item) => {
    const haystack = normalize(`${item.label} ${item.keywords ?? ""}`);
    return words.every((word) => haystack.includes(word));
  });
}
