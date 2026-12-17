import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries/fr";
import type { QuickRead as QuickReadData } from "@/types/project";

type QuickReadText = Dictionary["quickRead"];

/** Section complète de la page projet. */
export function QuickRead({ quickRead, t }: { quickRead: QuickReadData; t: QuickReadText }) {
  return (
    <section aria-labelledby="lecture-rapide">
      <SectionHeading id="lecture-rapide" title={t.title} meta={t.meta} />
      <div className="reveal pt-6">
        <QuickReadSummary quickRead={quickRead} t={t} />
      </div>
    </section>
  );
}

/** Les trois colonnes seules, réutilisées dans les cartes du mode lecture rapide. */
export function QuickReadSummary({
  quickRead,
  t,
  compact = false,
}: {
  quickRead: QuickReadData;
  t: QuickReadText;
  compact?: boolean;
}) {
  const text = compact ? "text-sm leading-5" : "text-body";
  return (
    <dl className={`grid md:grid-cols-3 ${compact ? "gap-6" : "gap-8 md:gap-10"}`}>
      <div>
        <dt className="text-sm text-ink-3">{t.context}</dt>
        <dd className={`mt-2 text-ink-2 ${text}`}>{quickRead.context}</dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">{t.built}</dt>
        <dd className="mt-2">
          <BulletList items={quickRead.built} className={`text-ink-2 ${text}`} />
        </dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">{t.impact}</dt>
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
