"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { Search } from "lucide-react";
import type { Dictionary } from "@/data/dictionaries/fr";
import { formatDuration } from "@/lib/format";
import { DEFAULT_LOCALE, fill, localePath, splitLocalePath } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { PROBLEM_PARAM, QUICK_VIEW, VIEW_PARAM, parseProblem } from "@/lib/project-filters";
import { PROBLEM_IDS } from "@/types/project";
import type { ProblemId } from "@/types/project";
import { Kbd } from "@/components/ui/Kbd";
import { profile } from "@/data/profile";
import { applyTheme, readTheme } from "@/features/theme/theme";
import { searchCommands } from "./lib/search-commands";

/** Le strict nécessaire pour la palette : le contenu complet des projets reste côté serveur. */
export interface PaletteProject {
  ref: string;
  href: string;
  title: string;
  tagline: string;
  problem: ProblemId;
  demoSeconds: number | null;
}

interface Command {
  group: string;
  label: string;
  keywords?: string;
  meta?: string;
  run: () => void;
}

const noSubscribe = () => () => {};

type PaletteText = Dictionary["palette"];

interface PaletteProps {
  locale: Locale;
  projects: readonly PaletteProject[];
  t: PaletteText;
  problems: Dictionary["problems"];
}

export function CommandPalette({ t, ...context }: PaletteProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isMac = useSyncExternalStore(noSubscribe, () => /Mac|iPhone|iPad/.test(navigator.userAgent), () => false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // showModal : piège le focus, rend le reste de la page inerte, gère Échap et rend le focus au déclencheur à la fermeture.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className="inline-flex h-8 items-center gap-2 rounded-control border border-line-strong bg-card px-2 text-sm text-ink-2 sm:pr-1.5 sm:pl-3 transition-colors duration-150 hover:bg-raised hover:text-ink"
      >
        <Search size={16} strokeWidth={1.5} aria-hidden />
        {/* Icône seule sur mobile (en-tête étroit) ; le libellé reste le nom accessible. */}
        <span className="sr-only sm:not-sr-only sm:mr-2">{t.trigger}</span>
        <span aria-hidden className="hidden gap-1 sm:inline-flex">
          <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t.dialogLabel}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto mt-24 w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-card border border-line bg-card p-0 text-ink shadow-xl shadow-black/15 backdrop:bg-black/50"
      >
        {/* Monté à chaque ouverture : requête, sélection et contexte de page repartent de zéro. */}
        {open ? <PaletteBody {...context} t={t} close={() => dialogRef.current?.close()} /> : null}
      </dialog>
    </>
  );
}

function PaletteBody({
  close,
  ...context
}: PaletteProps & {
  /** Ferme le <dialog> de façon synchrone (le focus revient au déclencheur avant le saut). */
  close: () => void;
}) {
  const { t } = context;
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  function go(href: string, scroll = true) {
    // Fermer d'abord : la fermeture rend le focus au déclencheur, on le déplace ensuite vers la cible.
    close();
    const url = new URL(href, window.location.href);
    if (url.pathname !== window.location.pathname) {
      router.push(`${url.pathname}${url.search}${url.hash}`, { scroll });
      return;
    }
    // Même page : replaceState, comme useProjectView (pas d'aller-retour serveur, pas d'entrée d'historique).
    if (url.href !== window.location.href) window.history.replaceState(null, "", url.href);
    const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }

  /** Copie et confirme dans la barre d'état ; la palette reste ouverte pour lire le résultat. */
  async function copyText(value: string, success: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(success);
    } catch {
      setStatus(t.copyRefused);
    }
  }

  /** Profil externe : nouvel onglet, sans accès à cette page (noopener, noreferrer), comme les liens du site. */
  function openInNewTab(href: string) {
    close();
    window.open(href, "_blank", "noopener,noreferrer");
  }

  /** mailto: / tel: : ouvre la messagerie ou le téléphone, hors du routeur Next. */
  function openExternal(href: string) {
    close();
    window.location.assign(href);
  }

  // Action immédiate puis fermeture, comme une navigation : le résultat se voit sur la page.
  function toggleTheme() {
    close();
    applyTheme(readTheme() === "dark" ? "light" : "dark");
  }

  // Lu une fois à l'ouverture : la palette n'existe que côté client, après une interaction.
  const [commands] = useState(() => buildCommands(context, { go, copyText, openExternal, openInNewTab, toggleTheme }));

  const results = searchCommands(commands, query);
  const activeIndex = Math.min(active, results.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    if (activeIndex >= 0) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  });

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    const count = results.length;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (count === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + count) % count);
    } else if (event.key === "Enter") {
      event.preventDefault();
      results[activeIndex]?.run();
    }
  }

  const groups = [...new Set(results.map((command) => command.group))];

  return (
    <div>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-ink-3" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-label={t.inputLabel}
          placeholder={t.placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          // Le focus visible est porté par l'option active ; le champ garde le focus clavier.
          className="h-12 w-full bg-transparent text-body outline-none placeholder:text-ink-3 focus-visible:outline-none"
        />
      </div>

      <div id={listId} role="listbox" aria-label={t.results} className="max-h-80 overflow-y-auto p-2">
        {results.length === 0 ? (
          <p className="px-3 py-6 text-sm text-ink-2">{fill(t.noResults, { query: query.trim() })}</p>
        ) : (
          groups.map((group) => (
            <div key={group} role="group" aria-label={group}>
              <p role="presentation" className="px-3 pt-3 pb-1 text-xs text-ink-3">
                {group}
              </p>
              {results.map((command, index) =>
                command.group === group ? (
                  <div
                    key={`${command.group}-${command.label}`}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === activeIndex}
                    onPointerMove={() => setActive(index)}
                    onClick={command.run}
                    className="flex h-10 cursor-pointer items-center justify-between gap-4 rounded-control px-3 text-sm text-ink-2 aria-selected:bg-raised aria-selected:text-ink aria-selected:shadow-[inset_2px_0_0_var(--color-accent)]"
                  >
                    <span className="truncate">{command.label}</span>
                    {command.meta ? (
                      <span className="shrink-0 font-mono text-xs tabular-nums text-ink-3">{command.meta}</span>
                    ) : null}
                  </div>
                ) : null,
              )}
            </div>
          ))
        )}
      </div>

      <p role="status" className="flex min-h-10 items-center gap-4 border-t border-line bg-paper px-4 text-xs text-ink-3">
        {status ?? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>↑ ↓</Kbd> {t.keys.browse}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>{t.keys.enter}</Kbd> {t.keys.open}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>{t.keys.escape}</Kbd> {t.keys.close}
            </span>
          </>
        )}
      </p>
    </div>
  );
}

function buildCommands(
  { locale, projects, t, problems }: PaletteProps,
  actions: {
    go: (href: string, scroll?: boolean) => void;
    copyText: (value: string, success: string) => Promise<void>;
    openExternal: (href: string) => void;
    openInNewTab: (href: string) => void;
    toggleTheme: () => void;
  },
): Command[] {
  const { go, copyText, openExternal, openInNewTab, toggleTheme } = actions;
  const { path } = splitLocalePath(window.location.pathname);
  const home = localePath(locale, "/");
  const onHome = path === "/";
  // Hors de l'accueil, filtre et vue repartent d'une URL vierge.
  const params = new URLSearchParams(onHome ? window.location.search : "");
  const currentProblem = parseProblem(params.get(PROBLEM_PARAM));
  const quick = params.get(VIEW_PARAM) === QUICK_VIEW;
  const otherLocale: Locale = locale === DEFAULT_LOCALE ? "en" : DEFAULT_LOCALE;

  function viewHref(key: string, value: string | null): string {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    const search = next.toString();
    return `${home}${search ? `?${search}` : ""}#projets`;
  }

  const pageSections: Command[] = [...document.querySelectorAll<HTMLHeadingElement>("main h2[id]")].map((heading) => ({
    group: t.groups.sections,
    label: heading.textContent,
    meta: t.thisPage,
    run: () => go(`#${heading.id}`),
  }));

  const sections: Command[] = onHome
    ? pageSections
    : [
        { group: t.groups.sections, label: t.home, run: () => go(home) },
        { group: t.groups.sections, label: t.demos, meta: t.home, run: () => go(`${home}#demos`) },
        { group: t.groups.sections, label: t.projects, meta: t.home, run: () => go(`${home}#projets`) },
        ...pageSections,
      ];

  const problemFilters: Command[] = PROBLEM_IDS.filter((id) => id !== currentProblem).map((id: ProblemId) => ({
    group: t.groups.actions,
    label: fill(t.filter, { problem: problems[id].label }),
    keywords: t.filterKeywords,
    run: () => go(viewHref(PROBLEM_PARAM, id)),
  }));

  return [
    ...sections,
    ...projects.map((project) => ({
      group: t.groups.projects,
      label: project.title,
      keywords: `${project.ref} ${project.tagline} ${problems[project.problem].label}`,
      meta: project.ref,
      run: () => go(project.href),
    })),
    ...projects.flatMap((project) =>
      project.demoSeconds === null
        ? []
        : [
            {
              group: t.groups.demos,
              label: fill(t.demo, { title: project.title }),
              keywords: `${project.ref} ${t.videoKeyword}`,
              meta: formatDuration(project.demoSeconds),
              run: () => go(`${project.href}#demo`),
            },
          ],
    ),
    {
      group: t.contactGroup,
      label: t.writeEmail,
      keywords: t.contactKeywords,
      meta: profile.email,
      run: () => openExternal(`mailto:${profile.email}`),
    },
    {
      group: t.contactGroup,
      label: t.call,
      keywords: t.contactKeywords,
      meta: profile.phone.display,
      run: () => openExternal(profile.phone.href),
    },
    ...profile.socials.map((social) => ({
      group: t.contactGroup,
      label: fill(t.openProfile, { site: social.name }),
      keywords: `${social.name} ${t.profileKeywords}`,
      meta: social.display,
      run: () => openInNewTab(social.href),
    })),
    {
      group: t.contactGroup,
      label: t.copyEmail,
      keywords: t.contactKeywords,
      run: () => void copyText(profile.email, t.emailCopied),
    },
    {
      group: t.contactGroup,
      label: t.copyPhone,
      keywords: t.contactKeywords,
      run: () => void copyText(profile.phone.display, t.phoneCopied),
    },
    {
      group: t.groups.actions,
      label: t.copyLink,
      keywords: t.copyKeywords,
      run: () => void copyText(window.location.href, t.copied),
    },
    {
      group: t.groups.actions,
      label: quick ? t.toList : t.toQuick,
      keywords: t.viewKeywords,
      run: () => go(viewHref(VIEW_PARAM, quick ? null : QUICK_VIEW)),
    },
    ...problemFilters,
    ...(currentProblem
      ? [{ group: t.groups.actions, label: t.clearFilter, keywords: t.clearKeywords, run: () => go(viewHref(PROBLEM_PARAM, null)) }]
      : []),
    {
      group: t.groups.actions,
      label: readTheme() === "dark" ? t.toLightTheme : t.toDarkTheme,
      keywords: t.themeKeywords,
      run: toggleTheme,
    },
    {
      group: t.groups.actions,
      label: t.switchLanguage,
      keywords: t.languageKeywords,
      // Même page dans l'autre langue, sans défilement (comme LanguageSwitch) : filtre conservé, pas d'ancre.
      run: () => go(`${localePath(otherLocale, path)}${window.location.search}`, false),
    },
  ];
}
