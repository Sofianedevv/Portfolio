"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

// data-theme (sombre dans le HTML, éventuellement passé à light par public/theme-init.js) est la source de vérité.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function ThemeToggle({ t }: { t: { toDark: string; toLight: string } }) {
  // Côté serveur : le défaut sombre du HTML ; un choix « clair » enregistré est repris à l'hydratation.
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "dark");
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {
          // Stockage refusé (navigation privée stricte) : le choix vaut pour la page en cours.
        }
      }}
      aria-label={next === "dark" ? t.toDark : t.toLight}
      className="inline-flex size-8 items-center justify-center rounded-control border border-line-strong bg-card text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
    >
      {theme === "dark" ? <Sun size={16} strokeWidth={1.5} aria-hidden /> : <Moon size={16} strokeWidth={1.5} aria-hidden />}
    </button>
  );
}
