import type { ProjectStatus as Status } from "@/types/project";

const statuses = {
  "en-production": { label: "En production", dot: "bg-positive" },
  livre: { label: "Livré", dot: "bg-ink-3" },
  "en-cours": { label: "En cours", dot: "bg-accent" },
  archive: { label: "Archivé", dot: "bg-ink-3/40" },
} as const satisfies Record<Status, { label: string; dot: string }>;

export function ProjectStatus({ status }: { status: Status }) {
  const { label, dot } = statuses[status];
  return (
    <span className="inline-flex items-center gap-2 text-xs text-ink-2">
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
