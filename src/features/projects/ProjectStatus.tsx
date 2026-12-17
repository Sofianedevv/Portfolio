import type { ProjectStatus as Status } from "@/types/project";

const dots = {
  "en-production": "bg-positive",
  livre: "bg-ink-3",
  "en-cours": "bg-accent",
  archive: "bg-ink-3/40",
} as const satisfies Record<Status, string>;

/** Le libellé vient du dictionnaire (statuses) ; la pastille de couleur est commune aux langues. */
export function ProjectStatus({ status, label }: { status: Status; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-ink-2">
      <span aria-hidden className={`size-1.5 rounded-full ${dots[status]}`} />
      {label}
    </span>
  );
}
