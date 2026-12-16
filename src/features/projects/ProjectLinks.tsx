import { ArrowUpRight } from "lucide-react";
import type { ProjectLink } from "@/types/project";

export function ProjectLinks({ links }: { links: readonly ProjectLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-ink underline decoration-ink/20 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
          >
            {link.label}
            <ArrowUpRight size={16} strokeWidth={1.5} className="text-ink-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}
