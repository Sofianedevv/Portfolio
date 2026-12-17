/** Repère de plan (P-01, ADR-01) : le détail signature du site, toujours en mono discret. */
export function RefCode({ children }: { children: string }) {
  return <span className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-accent">{children}</span>;
}
