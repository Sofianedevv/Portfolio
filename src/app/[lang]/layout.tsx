import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { Geist, Geist_Mono } from "next/font/google";
import { Logo } from "@/components/ui/Logo";
import { profile } from "@/data/profile";
import { CommandPalette } from "@/features/command-palette/CommandPalette";
import { ContactSection } from "@/features/contact/ContactSection";
import type { PaletteProject } from "@/features/command-palette/CommandPalette";
import { LanguageSwitch } from "@/features/i18n/LanguageSwitch";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { getDictionary } from "@/lib/dictionary";
import { LOCALES, isLocale, localePath } from "@/lib/i18n";
import { getProjects, projectHref } from "@/lib/projects";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(props: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return {
    title: { default: `${profile.name} · ${meta.role}`, template: `%s · ${profile.name}` },
    description: meta.description,
  };
}

export default async function RootLayout(props: LayoutProps<"/[lang]">) {
  const { lang } = await props.params;
  // Liste blanche : /xx/... n'existe pas (cacheComponents interdit dynamicParams, le rejet se fait ici).
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  const paletteProjects: PaletteProject[] = getProjects(lang).map((project) => ({
    ref: project.ref,
    href: projectHref(lang, project.slug),
    title: project.title,
    tagline: project.tagline,
    problem: project.problem,
    demoSeconds: project.demos.desktop.available ? project.demos.desktop.durationSeconds : null,
  }));

  // data-scroll-behavior : Next garde les changements de page instantanés, le défilement doux reste pour les ancres.
  return (
    // Sombre par défaut ; suppressHydrationWarning : boot.js peut passer data-theme à light avant l'hydratation.
    <html
      lang={lang}
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- doit s'exécuter avant le premier rendu, sinon flash de thème */}
        <script src="/boot.js" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenu"
          className="sr-only rounded-control bg-card px-4 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          {dict.shell.skipLink}
        </a>
        <header className="border-b border-line">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-6 md:px-8">
            <Link href={localePath(lang, "/")} className="flex min-w-0 items-center gap-2.5">
              <Logo />
              <span className="flex min-w-0 items-baseline gap-3">
                <span className="truncate text-base font-medium whitespace-nowrap">{profile.name}</span>
                <span className="hidden truncate text-sm text-ink-3 sm:inline">{dict.meta.role}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              {/* Le contact est le pied de chaque page : l'ancre fonctionne partout, avec le défilement doux. */}
              <a
                href="#contact"
                className="inline-flex h-8 items-center gap-2 rounded-control border border-accent/40 bg-accent/10 px-3 text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent/20"
              >
                <Mail size={16} strokeWidth={1.5} aria-hidden />
                <span className="hidden sm:inline">{dict.shell.contact}</span>
                <span className="sr-only sm:hidden">{dict.shell.contact}</span>
              </a>
              <CommandPalette
                locale={lang}
                projects={paletteProjects}
                t={dict.palette}
                problems={dict.problems}
              />
              <LanguageSwitch t={dict.shell.switchLanguage} />
              <ThemeToggle t={dict.shell.theme} />
            </div>
          </div>
        </header>
        {props.children}
        <ContactSection t={dict.contact} />
      </body>
    </html>
  );
}
