/** Monogramme « S » : même tracé que src/app/icon.svg, en couleurs du thème. Décoratif : le nom suit toujours. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" width={size} height={size} className="shrink-0">
      <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" className="fill-card stroke-line-strong" />
      <path
        d="M21.5 10.5C20.4 8.9 18.4 8 16 8c-3.1 0-5.4 1.7-5.4 4.1 0 2.7 2.6 3.3 5.4 3.9 2.8.6 5.4 1.3 5.4 4 0 2.4-2.3 4-5.4 4-2.4 0-4.5-.9-5.6-2.6"
        fill="none"
        strokeWidth="3"
        strokeLinecap="square"
        className="stroke-accent"
      />
    </svg>
  );
}
