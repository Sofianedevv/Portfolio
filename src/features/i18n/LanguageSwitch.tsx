"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_LOCALE, localePath, splitLocalePath } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

/** Même page dans l'autre langue, sans défilement : filtre et vue (?…) conservés, ancre (#…) volontairement omise. */
export function LanguageSwitch({ t }: { t: { label: string; ariaLabel: string } }) {
  const router = useRouter();
  const { locale, path } = splitLocalePath(usePathname());
  const target: Locale = locale === DEFAULT_LOCALE ? "en" : DEFAULT_LOCALE;
  const href = localePath(target, path);

  return (
    <Link
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={t.ariaLabel}
      onClick={(event) => {
        // Clic simple seulement : Ctrl/Cmd+clic garde l'ouverture dans un nouvel onglet.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Sans l'ancre ni scroll: false, Next défilerait jusqu'à la section (#projets…) ou en haut de page.
        router.push(`${href}${window.location.search}`, { scroll: false });
      }}
      className="inline-flex h-8 min-w-8 items-center justify-center rounded-control border border-line-strong bg-card px-2 font-mono text-xs text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
    >
      {t.label}
    </Link>
  );
}
