import { Check, X } from "lucide-react";
import { RefCode } from "@/components/ui/RefCode";
import type { Dictionary } from "@/data/dictionaries/fr";
import type { ArchitectureDecision } from "@/types/project";

export function DecisionRecord({ decision, t }: { decision: ArchitectureDecision; t: Dictionary["adr"] }) {
  const headingId = `decision-${decision.ref.toLowerCase()}`;
  return (
    <article aria-labelledby={headingId} className="reveal rounded-card border border-line bg-card p-6 md:p-8">
      <header className="flex items-baseline gap-3">
        <RefCode>{decision.ref}</RefCode>
        <h3 id={headingId} className="text-lg font-medium">
          {decision.title}
        </h3>
      </header>
      <p className="mt-3 max-w-[68ch] text-body text-ink-2">{decision.context}</p>

      <div className="mt-6 flex gap-3 rounded-control border border-accent/25 bg-accent/5 p-5">
        <Check size={16} strokeWidth={1.5} className="mt-1 shrink-0 text-accent" />
        <div>
          <p className="text-sm text-accent">{t.chosen}</p>
          <p className="mt-1 text-body text-ink">{decision.decision}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-10">
        <section>
          <h4 className="text-sm text-ink-3">{t.alternatives}</h4>
          <ul className="mt-3 space-y-4">
            {decision.alternatives.map((alt) => (
              <li key={alt.option} className="flex gap-3">
                <X size={16} strokeWidth={1.5} className="mt-1 shrink-0 text-ink-3" />
                <p className="text-body">
                  <span className="text-ink">{alt.option}</span>
                  <span className="block text-ink-2">{alt.whyNot}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="text-sm text-ink-3">{t.tradeoffs}</h4>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-body text-ink-2 marker:text-ink-3">
            {decision.tradeoffs.map((tradeoff) => (
              <li key={tradeoff}>{tradeoff}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
