// Résout l'alias "@/" de tsconfig pour `node --test` : "@/lib/projects" → src/lib/projects.ts.
// Chargé par --import ; le même fichier sert de hook dans le thread des loaders.
import { register } from "node:module";
import { isMainThread } from "node:worker_threads";

if (isMainThread) register(import.meta.url);

const src = new URL("../src/", import.meta.url);

export async function resolve(specifier, context, nextResolve) {
  if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
  return nextResolve(new URL(`${specifier.slice(2)}.ts`, src).href, context);
}
