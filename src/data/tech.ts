import type { TechId, TechLayer } from "@/types/project";

export const tech = {
  nextjs: { label: "Next.js", layer: "frontend" },
  react: { label: "React", layer: "frontend" },
  typescript: { label: "TypeScript", layer: "frontend" },
  tailwind: { label: "Tailwind CSS", layer: "frontend" },
  "tanstack-table": { label: "TanStack Table", layer: "frontend" },
  nodejs: { label: "Node.js", layer: "backend" },
  zod: { label: "Zod", layer: "backend" },
  bullmq: { label: "BullMQ", layer: "backend" },
  postgresql: { label: "PostgreSQL", layer: "donnees" },
  prisma: { label: "Prisma", layer: "donnees" },
  redis: { label: "Redis", layer: "donnees" },
  docker: { label: "Docker", layer: "infra" },
  playwright: { label: "Playwright", layer: "qualite" },
} as const satisfies Record<TechId, { label: string; layer: TechLayer }>;
