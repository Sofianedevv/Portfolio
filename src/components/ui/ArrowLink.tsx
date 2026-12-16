import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/** Lien texte secondaire fléché : `back` place la flèche à gauche (retour), sinon à droite (suite). */
export function ArrowLink({
  href,
  back = false,
  className = "",
  children,
}: {
  href: string;
  back?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const Arrow = back ? ArrowLeft : ArrowRight;
  const arrow = (
    <Arrow
      size={16}
      strokeWidth={1.5}
      className={`shrink-0 transition-transform duration-150 ${back ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`}
    />
  );
  return (
    <Link
      href={href}
      className={`group inline-flex h-8 items-center gap-2 text-sm text-ink-2 transition-colors duration-150 hover:text-ink ${className}`}
    >
      {back ? arrow : null}
      {children}
      {back ? null : arrow}
    </Link>
  );
}
