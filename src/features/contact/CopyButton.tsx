"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

type CopyState = "idle" | "copied" | "failed";

/** Copie une valeur (e-mail, téléphone) ; le résultat est annoncé aux lecteurs d'écran puis s'efface après 2 s. */
export function CopyButton({
  value,
  t,
}: {
  value: string;
  t: { label: string; copy: string; copied: string; failed: string };
}) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      aria-label={t.label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState("copied");
        } catch {
          setState("failed");
        }
      }}
      className="inline-flex h-8 shrink-0 items-center gap-2 rounded-control border border-line-strong bg-card px-3 text-sm text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
    >
      {state === "copied" ? (
        <Check size={16} strokeWidth={1.5} aria-hidden className="text-accent" />
      ) : (
        <Copy size={16} strokeWidth={1.5} aria-hidden />
      )}
      <span aria-live="polite">{state === "copied" ? t.copied : state === "failed" ? t.failed : t.copy}</span>
    </button>
  );
}
