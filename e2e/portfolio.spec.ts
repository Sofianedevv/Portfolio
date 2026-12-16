import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const projectsSection = (page: Page) => page.locator("section[aria-labelledby='projets']");
const paletteOf = (page: Page) => page.getByRole("dialog", { name: "Palette de commandes" });

/** Le raccourci n'écoute qu'après hydratation : on réappuie tant que la palette n'est pas ouverte. */
async function openPalette(page: Page) {
  const palette = paletteOf(page);
  await expect(async () => {
    if (!(await palette.isVisible())) await page.keyboard.press("ControlOrMeta+k");
    await expect(palette).toBeVisible({ timeout: 500 });
  }).toPass();
  return palette;
}

test("l'accueil affiche le registre complet sans erreur console (CSP comprise)", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(response?.headers()["x-powered-by"]).toBeUndefined();

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const section = projectsSection(page);
  for (const title of ["Atelier", "Relais", "Sentinelle", "Grille"]) {
    await expect(section.getByRole("link", { name: new RegExp(title) })).toBeVisible();
  }
  await expect(section.getByText("4 projets", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("le filtre « Problème résolu » réduit la liste et se retrouve dans l'URL", async ({ page }) => {
  await page.goto("/");
  const section = projectsSection(page);
  const filters = section.getByRole("group", { name: "Filtrer par problème résolu" });

  await filters.getByRole("button", { name: /Sécurité & fiabilité/ }).click();
  await expect(filters.getByRole("button", { name: /Sécurité & fiabilité/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/probleme=securite-fiabilite/);
  await expect(section.getByText("1 projet sur 4")).toBeVisible();
  await expect(section.getByRole("link", { name: /Sentinelle/ })).toBeVisible();
  await expect(section.getByRole("link", { name: /Atelier/ })).toHaveCount(0);

  // Lien partageable : le filtre survit au rechargement.
  await page.reload();
  await expect(section.getByText("1 projet sur 4")).toBeVisible();

  await filters.getByRole("button", { name: /^Tous/ }).click();
  await expect(section.getByText("4 projets", { exact: true })).toBeVisible();
});

test("un paramètre de filtre inconnu affiche tous les projets", async ({ page }) => {
  await page.goto("/?probleme=%3Cscript%3E");
  await expect(projectsSection(page).getByText("4 projets", { exact: true })).toBeVisible();
});

test("la lecture rapide affiche le résumé 30 s de chaque projet", async ({ page }) => {
  await page.goto("/");
  const section = projectsSection(page);

  await section.getByRole("button", { name: /Lecture rapide/ }).click();
  await expect(page).toHaveURL(/vue=rapide/);
  const cards = section.getByRole("article");
  await expect(cards).toHaveCount(4);
  const first = cards.first();
  for (const term of ["Contexte", "Ce que j'ai construit", "Impact"]) {
    await expect(first.getByText(term, { exact: true })).toBeVisible();
  }
  await expect(first.getByRole("link", { name: /Voir la démo/ })).toBeVisible();

  await section.getByRole("button", { name: /^Liste/ }).click();
  await expect(cards).toHaveCount(0);
});

test("une page projet montre la décision d'archi et la zone de démo", async ({ page }) => {
  await page.goto("/");
  await projectsSection(page).getByRole("link", { name: /Atelier/ }).click();
  await expect(page).toHaveURL(/\/projects\/atelier-planification$/);
  await expect(page.getByRole("heading", { level: 1, name: "Atelier" })).toBeVisible();

  await expect(page.getByRole("heading", { level: 2, name: /Décisions? d'archi/ })).toBeVisible();
  await expect(page.getByText("Choix retenu").first()).toBeVisible();
  await expect(page.getByText("Alternatives écartées").first()).toBeVisible();

  const demo = page.locator("section[aria-labelledby='demo']");
  await expect(demo.getByText("Version mobile en cours de montage")).toBeVisible();
  const play = demo.getByRole("button", { name: /Lire la démo/ });
  await expect(play).toBeVisible();
  // Rien n'est chargé avant le clic ; ensuite, la vidéo ou un état d'erreur explicite.
  await expect(demo.locator("video")).toHaveCount(0);
  await play.click();
  await expect(demo.locator("video").or(demo.getByRole("alert"))).toBeVisible();
});

// cacheComponents envoie le shell avant notFound() : statut 200, page 404 rendue et noindex (doc Next, notFound).
test("un slug inconnu affiche la page 404, non indexable", async ({ page }) => {
  await page.goto("/projects/inexistant");
  await expect(page.getByText("404").first()).toBeVisible();
  await expect(page.locator("meta[name='robots'][content*='noindex']").first()).toHaveCount(1);
});

test("la palette s'ouvre au clavier, filtre et navigue", async ({ page }) => {
  await page.goto("/");
  const palette = await openPalette(page);
  const input = palette.getByRole("combobox");
  await expect(input).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();

  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(palette).toBeVisible();
  await input.fill("Grille");
  await expect(palette.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await expect(palette.getByRole("option").first()).toContainText("Grille");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/projects\/grille-pilotage/);
  await expect(page.getByRole("heading", { level: 1, name: "Grille" })).toBeVisible();
});

test("la palette applique un filtre depuis le clavier", async ({ page }) => {
  await page.goto("/");
  const palette = await openPalette(page);
  await palette.getByRole("combobox").fill("Filtrer : Interface");
  await page.keyboard.press("Enter");

  await expect(palette).toBeHidden();
  await expect(page).toHaveURL(/probleme=interface-complexe/);
  await expect(projectsSection(page).getByText("1 projet sur 4")).toBeVisible();
});
