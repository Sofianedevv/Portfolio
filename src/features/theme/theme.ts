// data-theme (sombre dans le HTML, éventuellement passé à light par public/boot.js) est la source de vérité.
// Partagé par ThemeToggle (en-tête) et la palette de commandes.

export type Theme = "light" | "dark";

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Stockage refusé (navigation privée stricte) : le choix vaut pour la page en cours.
  }
}

/** Abonnement aux changements de data-theme, d'où qu'ils viennent (bouton, palette). */
export function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
