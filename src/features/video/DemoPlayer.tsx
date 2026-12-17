"use client";

import Image from "next/image";
import { useState } from "react";
import { Play, RotateCcw, VideoOff } from "lucide-react";
import type { Dictionary } from "@/data/dictionaries/fr";
import { formatDuration } from "@/lib/format";
import { fill } from "@/lib/i18n";
import type { AspectRatio, DemoVideo, ProjectDemo, VideoSource } from "@/types/project";

type PlayerState = "idle" | "loading" | "ready" | "error";

const frame = "relative overflow-hidden rounded-card border border-line";

/**
 * Rien n'est téléchargé avant le clic : seule l'image du poster est chargée.
 * Le média (fichier ou embed) n'est monté qu'à la demande, puis fondu au-dessus du poster une fois prêt.
 */
type PlayerText = Dictionary["player"];

export function DemoPlayer({
  demo,
  t,
  eager = false,
  compact = false,
  sizes,
  emptyRatio = "16/9",
}: {
  demo: ProjectDemo;
  t: PlayerText;
  /** Poster prioritaire : seulement pour la démo visible au premier écran. */
  eager?: boolean;
  /** Variante réduite pour les colonnes étroites : sans description. */
  compact?: boolean;
  /** Largeur affichée du poster, si elle diffère du défaut de la variante. */
  sizes?: string;
  /** Format de l'encart quand la vidéo manque, pour qu'il occupe la place de la future vidéo. */
  emptyRatio?: AspectRatio;
}) {
  if (!demo.available) return <DemoUnavailable reason={demo.reason} ratio={emptyRatio} compact={compact} />;
  return <VideoPlayer video={demo} t={t} eager={eager} compact={compact} sizes={sizes} />;
}

function VideoPlayer({
  video,
  t,
  eager,
  compact,
  sizes,
}: {
  video: DemoVideo;
  t: PlayerText;
  eager: boolean;
  compact: boolean;
  sizes: string | undefined;
}) {
  const [state, setState] = useState<PlayerState>("idle");
  const [attempt, setAttempt] = useState(0);
  const duration = formatDuration(video.durationSeconds);

  return (
    <figure>
      <div className={`${frame} bg-raised`} style={{ aspectRatio: cssRatio(video.aspectRatio) }}>
        <Image
          src={video.poster}
          alt=""
          fill
          sizes={sizes ?? (compact ? "(min-width: 1024px) 360px, 100vw" : "(min-width: 1024px) 720px, 100vw")}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          className="object-cover"
        />

        {state === "loading" || state === "ready" ? (
          <Media
            key={attempt}
            source={video.source}
            title={video.title}
            captions={video.captions}
            visible={state === "ready"}
            onReady={(element) => {
              setState("ready");
              element.focus();
            }}
            onError={() => setState("error")}
          />
        ) : null}

        {state === "idle" ? (
          <button
            type="button"
            onClick={() => setState("loading")}
            aria-label={fill(t.playLabel, { title: video.title, duration })}
            className={`group absolute inset-0 flex items-end ${compact ? "p-3" : "p-4 md:p-6"}`}
          >
            <span className={`inline-flex items-center gap-2.5 rounded-control bg-card text-sm ${compact ? "h-9 px-3" : "h-11 px-4"} font-medium text-ink shadow-md shadow-black/15 transition-[transform,background-color] duration-150 ease-out group-hover:bg-raised group-active:scale-[0.98]`}>
              <Play size={16} strokeWidth={1.5} className="fill-current" />
              {t.play}
              <span className="font-mono text-xs tabular-nums text-ink-3">{duration}</span>
            </span>
          </button>
        ) : null}

        {state === "loading" ? (
          <p role="status" className="absolute bottom-4 left-4 rounded-control bg-card px-3 py-1.5 text-xs text-ink-2 md:bottom-6 md:left-6">
            {t.loading}
          </p>
        ) : null}

        {state === "error" ? (
          <div role="alert" className="absolute inset-0 flex flex-col items-start justify-end gap-3 bg-black/75 p-4 text-white md:p-6">
            <p className="text-body font-medium">{t.errorTitle}</p>
            <p className="text-sm text-white/75">{t.errorHint}</p>
            <button
              type="button"
              onClick={() => {
                setAttempt((n) => n + 1);
                setState("loading");
              }}
              className="inline-flex h-9 items-center gap-2 rounded-control bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:bg-raised"
            >
              <RotateCcw size={16} strokeWidth={1.5} />
              {t.retry}
            </button>
          </div>
        ) : null}
      </div>

      {compact ? (
        <figcaption className="mt-3 text-sm font-medium">{video.title}</figcaption>
      ) : (
        <figcaption className="mt-4 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-8">
          <span className="text-body font-medium">{video.title}</span>
          <span className="max-w-[52ch] text-sm leading-5 text-ink-2 md:text-right">{video.description}</span>
        </figcaption>
      )}
    </figure>
  );
}

interface MediaProps {
  source: VideoSource;
  title: string;
  captions: DemoVideo["captions"];
  visible: boolean;
  onReady: (element: HTMLVideoElement | HTMLIFrameElement) => void;
  onError: () => void;
}

function Media({ source, title, captions, visible, onReady, onError }: MediaProps) {
  const className = `absolute inset-0 size-full transition-opacity duration-300 ease-out ${visible ? "opacity-100" : "opacity-0"}`;

  if (source.kind === "file") {
    const lastIndex = source.files.length - 1;
    return (
      <video
        className={`${className} bg-black`}
        controls
        autoPlay
        playsInline
        preload="auto"
        onLoadedData={(event) => onReady(event.currentTarget)}
        onError={onError}
      >
        {source.files.map((file, index) => (
          // Avec plusieurs <source>, l'échec final n'est signalé que sur la dernière.
          <source key={file.src} src={file.src} type={file.type} onError={index === lastIndex ? onError : undefined} />
        ))}
        {captions ? <track kind="captions" src={captions.src} srcLang={captions.srcLang} label={captions.label} default /> : null}
      </video>
    );
  }

  const id = encodeURIComponent(source.id);
  const src =
    source.kind === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
      : `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;

  // shortcut: un embed ne signale pas une vidéo introuvable, le lecteur de l'hébergeur affiche sa propre erreur.
  return (
    <iframe
      className={className}
      src={src}
      title={title}
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={(event) => onReady(event.currentTarget)}
    />
  );
}

function DemoUnavailable({ reason, ratio, compact }: { reason: string; ratio: AspectRatio; compact: boolean }) {
  return (
    <div
      className={`${frame} flex flex-col items-start justify-end gap-2 bg-raised ${compact ? "p-4" : "p-6"}`}
      style={{ aspectRatio: cssRatio(ratio) }}
    >
      <VideoOff size={16} strokeWidth={1.5} className="text-ink-3" />
      <p className="max-w-[48ch] text-sm leading-5 text-ink-2">{reason}</p>
    </div>
  );
}

/** "9/19.5" → "9 / 19.5" : la propriété CSS aspect-ratio accepte les décimales. */
function cssRatio(ratio: AspectRatio): string {
  return ratio.replace("/", " / ");
}
