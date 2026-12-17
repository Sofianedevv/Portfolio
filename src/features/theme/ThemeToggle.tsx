"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, readTheme, subscribeTheme } from "./theme";
import type { Theme } from "./theme";

export function ThemeToggle({ t }: { t: { toDark: string; toLight: string } }) {
  // Côté serveur : le défaut sombre du HTML ; un choix « clair » enregistré est repris à l'hydratation.
  const theme = useSyncExternalStore<Theme>(subscribeTheme, readTheme, () => "dark");
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      aria-label={next === "dark" ? t.toDark : t.toLight}
      className="inline-flex size-8 items-center justify-center rounded-control border border-line-strong bg-card text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
    >
      {theme === "dark" ? <Sun size={16} strokeWidth={1.5} aria-hidden /> : <Moon size={16} strokeWidth={1.5} aria-hidden />}
    </button>
  );
}
