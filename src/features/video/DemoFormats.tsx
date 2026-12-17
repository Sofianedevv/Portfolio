import type { Dictionary } from "@/data/dictionaries/fr";
import { formatDuration } from "@/lib/format";
import type { ProjectDemo, ProjectDemos } from "@/types/project";
import { DemoPlayer } from "./DemoPlayer";

/**
 * Le même parcours en deux formats : bureau à gauche, téléphone à droite.
 * Largeur de la colonne mobile choisie pour qu'un 9/19.5 ait la hauteur d'un 16/9 à pleine largeur de page.
 */
export function DemoFormats({
  demos,
  labels,
  player,
}: {
  demos: ProjectDemos;
  labels: { desktop: string; mobile: string };
  player: Dictionary["player"];
}) {
  return (
    <div className="reveal grid gap-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-start lg:gap-6">
      <div>
        <FormatLabel label={labels.desktop} demo={demos.desktop} />
        <DemoPlayer demo={demos.desktop} t={player} eager sizes="(min-width: 1152px) 840px, 100vw" emptyRatio="16/9" />
      </div>
      <div className="max-w-56 lg:max-w-none">
        <FormatLabel label={labels.mobile} demo={demos.mobile} />
        <DemoPlayer demo={demos.mobile} t={player} compact sizes="224px" emptyRatio="9/19.5" />
      </div>
    </div>
  );
}

function FormatLabel({ label, demo }: { label: string; demo: ProjectDemo }) {
  return (
    <p className="mb-3 flex items-baseline gap-3 text-sm text-ink-3">
      {label}
      {demo.available ? <span className="font-mono text-xs tabular-nums">{formatDuration(demo.durationSeconds)}</span> : null}
    </p>
  );
}
