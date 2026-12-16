import type { ReactNode } from "react";

export function SectionHeading({ id, title, meta }: { id: string; title: string; meta?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
      <h2 id={id} tabIndex={-1} className="scroll-mt-16 text-xl font-medium">
        {title}
      </h2>
      {meta ? <span className="font-mono text-xs tabular-nums text-ink-3">{meta}</span> : null}
    </div>
  );
}
