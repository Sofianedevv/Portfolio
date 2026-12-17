"use client";

import { useEffect, useState } from "react";
import { typedLengths } from "./lib/typing";

interface TypingState {
  title: number;
  intro: number;
  /** La frappe a pris la main : le texte n'est plus masqué par le CSS de pré-rendu. */
  started: boolean;
  caret: boolean;
}

/** Temps pendant lequel le curseur reste affiché une fois le texte tapé. */
const CARET_LINGER_MS = 1400;

/**
 * Titre et introduction de l'accueil, tapés comme dans un terminal à la première visite de la session.
 * Le HTML statique contient le texte complet ; les lecteurs d'écran lisent le texte entier (sr-only),
 * la version visible est aria-hidden. La place du texte restant est réservée (invisible) : rien ne bouge.
 */
export function TypedIntro({ prompt, title, intro }: { prompt: string; title: string; intro: string }) {
  const [state, setState] = useState<TypingState>({
    title: title.length,
    intro: intro.length,
    started: false,
    caret: false,
  });

  useEffect(() => {
    const root = document.documentElement;
    // Posé par public/boot.js : première visite de la session, animations autorisées.
    if (root.dataset.intro !== "typing") return;

    let frame = 0;
    let lingerTimer = 0;
    let start: number | null = null;

    function tick(now: number) {
      start ??= now;
      const lengths = typedLengths(now - start, title.length, intro.length);
      // Nouveau rendu seulement quand un caractère s'ajoute, pas à chaque image.
      setState((current) =>
        current.started && current.title === lengths.title && current.intro === lengths.intro
          ? current
          : { title: lengths.title, intro: lengths.intro, started: true, caret: true },
      );
      if (!lengths.done) {
        frame = requestAnimationFrame(tick);
        return;
      }
      delete root.dataset.intro;
      try {
        sessionStorage.setItem("intro-played", "1");
      } catch {
        // Stockage refusé : l'intro rejouera au prochain chargement, sans autre conséquence.
      }
      lingerTimer = window.setTimeout(() => setState((current) => ({ ...current, caret: false })), CARET_LINGER_MS);
    }

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(lingerTimer);
    };
  }, [title, intro]);

  const pending = state.started ? "" : "intro-pending";
  const titleTyping = state.caret && state.title < title.length;
  const introCaret = state.caret && !titleTyping;

  return (
    <>
      <p aria-hidden className="mb-6 font-mono text-sm text-ink-3">
        <span className="text-accent">~/portfolio</span> $ {prompt}
      </p>
      <h1 className="text-4xl font-medium md:text-display">
        <span className="sr-only">{title}</span>
        <span aria-hidden className={pending}>
          {title.slice(0, state.title)}
          {titleTyping ? <Caret /> : null}
          <span className="invisible">{title.slice(state.title)}</span>
        </span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-2">
        <span className="sr-only">{intro}</span>
        <span aria-hidden className={pending}>
          {intro.slice(0, state.intro)}
          {introCaret ? <Caret /> : null}
          <span className="invisible">{intro.slice(state.intro)}</span>
        </span>
      </p>
    </>
  );
}

/** Largeur nulle dans le flux (le bloc dépasse en absolu) : le texte ne se décale pas quand il avance. */
function Caret() {
  return (
    <span className="relative inline-block w-0 align-baseline">
      <span className="caret absolute bottom-[-0.15em] left-[0.05em] h-[1em] w-[0.5em] bg-accent" />
    </span>
  );
}
