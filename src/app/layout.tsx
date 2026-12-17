import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { profile } from "@/data/profile";
import { CommandPalette } from "@/features/command-palette/CommandPalette";
import type { PaletteProject } from "@/features/command-palette/CommandPalette";
import { getProjects, projectHref } from "@/lib/projects";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: `${profile.name} · ${profile.role}`, template: `%s · ${profile.name}` },
  description: "Projets, démos vidéo et décisions d'architecture",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const paletteProjects: PaletteProject[] = getProjects().map((project) => ({
    ref: project.ref,
    href: projectHref(project.slug),
    title: project.title,
    tagline: project.tagline,
    problem: project.problem,
    demoSeconds: project.demos.desktop.available ? project.demos.desktop.durationSeconds : null,
  }));

  // data-scroll-behavior : Next garde les changements de page instantanés, le défilement doux reste pour les ancres.
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenu"
          className="sr-only rounded-control bg-card px-4 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Aller au contenu
        </a>
        <header className="border-b border-line">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-6 md:px-8">
            <Link href="/" className="flex min-w-0 items-baseline gap-3">
              <span className="text-base font-medium">{profile.name}</span>
              <span className="hidden truncate text-sm text-ink-3 sm:inline">{profile.role}</span>
            </Link>
            <CommandPalette projects={paletteProjects} />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
