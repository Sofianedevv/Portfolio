import type { ReactNode } from "react";

/** Touche de clavier : raccourcis de la palette, nulle part ailleurs. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-b-2 border-line-strong bg-card px-1 font-mono text-xs text-ink-2">
      {children}
    </kbd>
  );
}
