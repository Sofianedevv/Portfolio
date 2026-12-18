import { ArrowUpRight, Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";
import type { Dictionary } from "@/data/dictionaries/fr";
import { profile } from "@/data/profile";
import { CopyButton } from "./CopyButton";
import { SocialIcon } from "./SocialIcon";

type ContactText = Dictionary["contact"];

/** Pied de chaque page : le contact, cible du bouton « Contact » de l'en-tête (#contact). */
export function ContactSection({ t }: { t: ContactText }) {
  return (
    <footer aria-labelledby="contact" className="border-t border-line">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <p aria-hidden className="mb-4 font-mono text-sm text-ink-3">
            <span className="text-accent">~/portfolio</span> $ {t.prompt}
          </p>
          <h2
            id="contact"
            tabIndex={-1}
            className="scroll-mt-16 text-2xl font-medium md:text-title"
          >
            {t.title}
          </h2>
          <p className="mt-4 max-w-lg text-body text-ink-2">{t.intro}</p>
        </div>
        <div className="flex flex-col gap-3 self-center">
          <ul className="flex flex-col gap-3">
            <ContactRow
              icon={<Mail size={16} strokeWidth={1.5} aria-hidden />}
              label={t.email}
              href={`mailto:${profile.email}`}
              value={profile.email}
              copy={{ ...t.copy, label: t.copyEmail }}
            />
            <ContactRow
              icon={<Phone size={16} strokeWidth={1.5} aria-hidden />}
              label={t.phone}
              href={profile.phone.href}
              value={profile.phone.display}
              copy={{ ...t.copy, label: t.copyPhone }}
            />
          </ul>
          <ul className="grid gap-3 sm:grid-cols-2">
            {profile.socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-card border border-line bg-card px-5 py-4 transition-colors duration-150 hover:bg-raised"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent/10 text-accent">
                    <SocialIcon id={social.id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-ink-3">
                      {social.name}
                    </span>
                    <span className="block truncate font-medium">
                      {social.display}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden
                    className="shrink-0 text-ink-3 transition-colors duration-150 group-hover:text-accent"
                  />
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({
  icon,
  label,
  href,
  value,
  copy,
}: {
  icon: ReactNode;
  label: string;
  href: string;
  value: string;
  copy: { label: string; copy: string; copied: string; failed: string };
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-card border border-line bg-card px-5 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent/10 text-accent">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm text-ink-3">{label}</p>
          <a
            href={href}
            className="block truncate text-lg font-medium tabular-nums underline decoration-ink/20 underline-offset-4 transition-colors duration-150 hover:decoration-accent"
          >
            {value}
          </a>
        </div>
      </div>
      <CopyButton value={value} t={copy} />
    </li>
  );
}
