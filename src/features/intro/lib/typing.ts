/** Rythme de frappe : le titre lettre à lettre, une courte pause, puis le paragraphe plus vite. */
export const TYPING = { startDelayMs: 250, titleCharMs: 32, pauseMs: 300, introCharMs: 9 } as const;

export interface TypedLengths {
  title: number;
  intro: number;
  done: boolean;
}

const clamp = (value: number, max: number) => Math.min(Math.max(Math.floor(value), 0), max);

/** Nombre de caractères visibles de chaque texte après `elapsedMs` de frappe. */
export function typedLengths(elapsedMs: number, titleLength: number, introLength: number): TypedLengths {
  const t = elapsedMs - TYPING.startDelayMs;
  const title = clamp(t / TYPING.titleCharMs, titleLength);
  const introStart = titleLength * TYPING.titleCharMs + TYPING.pauseMs;
  const intro = clamp((t - introStart) / TYPING.introCharMs, introLength);
  return { title, intro, done: title === titleLength && intro === introLength };
}
