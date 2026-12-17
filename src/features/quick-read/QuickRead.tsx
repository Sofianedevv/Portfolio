import { SectionHeading } from "@/components/ui/SectionHeading";
import type { QuickRead as QuickReadData } from "@/types/project";

/** Section complète de la page projet. */
export function QuickRead({ quickRead }: { quickRead: QuickReadData }) {
  return (
    <section aria-labelledby="lecture-rapide">
      <SectionHeading id="lecture-rapide" title="Lecture rapide" meta="30 s" />
      <div className="reveal pt-6">
        <QuickReadSummary quickRead={quickRead} />
      </div>
    </section>
  );
}

/** Les trois colonnes seules, réutilisées dans les cartes du mode lecture rapide. */
export function QuickReadSummary({ quickRead, compact = false }: { quickRead: QuickReadData; compact?: boolean }) {
  const text = compact ? "text-sm leading-5" : "text-body";
  return (
    <dl className={`grid md:grid-cols-3 ${compact ? "gap-6" : "gap-8 md:gap-10"}`}>
      <div>
        <dt className="text-sm text-ink-3">Contexte</dt>
        <dd className={`mt-2 text-ink-2 ${text}`}>{quickRead.context}</dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">Ce que j&apos;ai construit</dt>
        <dd className="mt-2">
          <BulletList items={quickRead.built} className={`text-ink-2 ${text}`} />
        </dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">Impact</dt>
        <dd className="mt-2">
          <BulletList items={quickRead.impact} className={`text-ink ${text}`} />
        </dd>
      </div>
    </dl>
  );
}

function BulletList({ items, className }: { items: readonly string[]; className: string }) {
  return (
    <ul className={`list-disc space-y-2 pl-4 marker:text-ink-3 ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
