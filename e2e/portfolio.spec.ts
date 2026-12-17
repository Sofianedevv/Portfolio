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
  for (const title of ["Telio", "Cloze", "Retro rent car"]) {
    await expect(section.getByRole("link", { name: new RegExp(title) })).toBeVisible();
  }
  await expect(section.getByText("3 projets", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("le filtre « Problème résolu » réduit la liste et se retrouve dans l'URL", async ({ page }) => {
  await page.goto("/");
  const section = projectsSection(page);
  const filters = section.getByRole("group", { name: "Filtrer par problème résolu" });

  await filters.getByRole("button", { name: /Sécurité & fiabilité/ }).click();
  await expect(filters.getByRole("button", { name: /Sécurité & fiabilité/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/probleme=securite-fiabilite/);
  await expect(section.getByText("1 projet sur 3")).toBeVisible();
  await expect(section.getByRole("link", { name: /Retro rent car/ })).toBeVisible();
  await expect(section.getByRole("link", { name: /Telio/ })).toHaveCount(0);

  // Lien partageable : le filtre survit au rechargement.
  await page.reload();
  await expect(section.getByText("1 projet sur 3")).toBeVisible();

  await filters.getByRole("button", { name: /^Tous/ }).click();
  await expect(section.getByText("3 projets", { exact: true })).toBeVisible();
});

test("un paramètre de filtre inconnu affiche tous les projets", async ({ page }) => {
  await page.goto("/?probleme=%3Cscript%3E");
  await expect(projectsSection(page).getByText("3 projets", { exact: true })).toBeVisible();
});

test("la lecture rapide affiche le résumé 30 s de chaque projet", async ({ page }) => {
  await page.goto("/");
  const section = projectsSection(page);

  await section.getByRole("button", { name: /Lecture rapide/ }).click();
  await expect(page).toHaveURL(/vue=rapide/);
  const cards = section.getByRole("article");
  await expect(cards).toHaveCount(3);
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
  await projectsSection(page).getByRole("link", { name: /Telio/ }).click();
  await expect(page).toHaveURL(/\/projects\/telio-planification$/);
  await expect(page.getByRole("heading", { level: 1, name: "Telio" })).toBeVisible();

  await expect(page.getByRole("heading", { level: 2, name: /Décisions? d'archi/ })).toBeVisible();
  await expect(page.getByText("Choix retenu").first()).toBeVisible();
  await expect(page.getByText("Alternatives écartées").first()).toBeVisible();

  // Les tests restent hors ligne : l'embed est monté mais l'hébergeur n'est pas contacté.
  await page.route(/youtube-nocookie\.com|player\.vimeo\.com/, (route) => route.abort());

  const demo = page.locator("section[aria-labelledby='demo']");
  const plays = demo.getByRole("button", { name: /Lire la démo/ });
  await expect(plays).toHaveCount(2); // bureau et mobile
  // Rien n'est chargé avant le clic ; ensuite, le lecteur de la vidéo cliquée seulement.
  await expect(demo.locator("iframe, video")).toHaveCount(0);
  await plays.first().click();
  await expect(demo.locator("iframe, video")).toHaveCount(1);});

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
  await input.fill("Cloze");
  await expect(palette.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await expect(palette.getByRole("option").first()).toContainText("Cloze");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/projects\/cloze-factures/);
  await expect(page.getByRole("heading", { level: 1, name: "Cloze" })).toBeVisible();
});

test("la palette applique un filtre depuis le clavier", async ({ page }) => {
  await page.goto("/");
  const palette = await openPalette(page);
  await palette.getByRole("combobox").fill("Filtrer : Workflow");
  await page.keyboard.press("Enter");

  await expect(palette).toBeHidden();
  await expect(page).toHaveURL(/probleme=workflow-automatisation/);
  await expect(projectsSection(page).getByText("1 projet sur 3")).toBeVisible();
});
