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
  await expect(section.getByRole("link", { name: /Cloze/ })).toBeVisible();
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
  await expect(page).toHaveURL(/\/projects\/telio-artisans$/);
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

  await expect(page).toHaveURL(/\/projects\/cloze-audit-contrats/);
  await expect(page.getByRole("heading", { level: 1, name: "Cloze" })).toBeVisible();
});

test("la palette applique un filtre depuis le clavier", async ({ page }) => {
  await page.goto("/");
  const palette = await openPalette(page);
  await palette.getByRole("combobox").fill("Filtrer : Sécurité");
  await page.keyboard.press("Enter");

  await expect(palette).toBeHidden();
  await expect(page).toHaveURL(/probleme=securite-fiabilite/);
  await expect(projectsSection(page).getByText("1 projet sur 3")).toBeVisible();
});

test("le site est sombre par défaut ; le bouton de thème bascule et retient le choix", async ({ page }) => {
  // Le défaut ne dépend pas de la préférence du système.
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Activer le thème clair" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");

  // Choix appliqué avant le premier rendu au rechargement.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Activer le thème sombre" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
});

test("le bouton de langue traduit la page en anglais et revient en français en gardant le filtre", async ({ page }) => {
  await page.goto("/?probleme=securite-fiabilite#projets");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  // Le bouton est en haut de page : y revenir, puis vérifier que changer de langue ne fait pas défiler.
  // Le défilement doux vers #projets peut encore être en cours : réessayer jusqu'à ce que la page reste en haut.
  await expect
    .poll(async () => {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(100);
      return page.evaluate(() => window.scrollY);
    })
    .toBe(0);

  await page.getByRole("link", { name: "Read this page in English" }).click();
  await expect(page).toHaveURL(/\/en\?probleme=securite-fiabilite$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Business web applications/);
  const section = projectsSection(page);
  await expect(section.getByText("1 project of 3")).toBeVisible();
  // Mesuré une fois la page anglaise rendue : aucun défilement vers #projets ni ailleurs.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  // Contenu du projet traduit, URL de la page projet préfixée.
  await section.getByRole("link", { name: /Cloze/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/cloze-audit-contrats$/);
  await expect(page.getByText("Chosen option").first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Quick read" })).toBeVisible();

  await page.getByRole("link", { name: "Lire cette page en français" }).click();
  await expect(page).toHaveURL(/\/projects\/cloze-audit-contrats$/);
  await expect(page.getByText("Choix retenu").first()).toBeVisible();
});

test("/fr redirige vers l'adresse sans préfixe", async ({ page }) => {
  await page.goto("/fr/projects/telio-artisans");
  await expect(page).toHaveURL(/\/projects\/telio-artisans$/);
  expect(new URL(page.url()).pathname).toBe("/projects/telio-artisans");
});

test("l'intro de l'accueil se tape à la première visite, puis plus dans la session", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const typed = page.locator("h1 > span[aria-hidden]");
  const title = "Des applications web métier, de la base de données à l'interface";

  // Pendant la frappe, une partie seulement du titre est visible ; le nom accessible est complet d'emblée.
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeAttached();
  await expect(html).toHaveAttribute("data-intro", "typing");
  await expect(html).not.toHaveAttribute("data-intro", /./, { timeout: 10_000 });
  await expect(typed).toHaveText(title);

  await page.reload();
  await expect(html).not.toHaveAttribute("data-intro", /./);
  await expect(typed).toHaveText(title);
});

test("l'intro ne s'anime pas si l'utilisateur demande moins d'animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-intro", /./);
  await expect(page.locator("h1 > span[aria-hidden]")).toBeVisible();
});

test("la palette change le thème et retient le choix", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");

  let palette = await openPalette(page);
  await palette.getByRole("combobox").fill("thème");
  await expect(palette.getByRole("option").first()).toContainText("Passer au thème clair");
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(html).toHaveAttribute("data-theme", "light");

  // Le libellé suit le thème courant, et le choix survit au rechargement.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  palette = await openPalette(page);
  await palette.getByRole("combobox").fill("thème");
  await expect(palette.getByRole("option").first()).toContainText("Passer au thème sombre");
});

test("le contact est accessible depuis l'en-tête, cliquable et copiable", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/projects/cloze-audit-contrats");

  await page.getByRole("banner").getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/#contact$/);
  const contact = page.getByRole("contentinfo");
  await expect(contact.getByRole("heading", { level: 2, name: "Contact" })).toBeInViewport();

  await expect(contact.getByRole("link", { name: "sofiane.chadili1@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:sofiane.chadili1@gmail.com",
  );
  await expect(contact.getByRole("link", { name: "+33 7 78 72 98 56" })).toHaveAttribute("href", "tel:+33778729856");

  await contact.getByRole("button", { name: "Copier l'adresse e-mail" }).click();
  await expect(contact.getByRole("button", { name: "Copier l'adresse e-mail" })).toContainText("Copié");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("sofiane.chadili1@gmail.com");
});

test("la palette propose les actions de contact", async ({ page }) => {
  await page.goto("/");
  const palette = await openPalette(page);
  await palette.getByRole("combobox").fill("contact");
  const options = palette.getByRole("option");
  await expect(options.filter({ hasText: "Écrire un e-mail" })).toContainText("sofiane.chadili1@gmail.com");
  await expect(options.filter({ hasText: "Appeler" })).toContainText("+33 7 78 72 98 56");
  await expect(options.filter({ hasText: "Copier le numéro de téléphone" })).toHaveCount(1);
});

test("le contact renvoie vers les profils externes dans un nouvel onglet", async ({ page }) => {
  await page.goto("/");
  const github = page.getByRole("contentinfo").getByRole("link", { name: /GitHub/ });
  await expect(github).toHaveAttribute("href", "https://github.com/Sofianedevv");
  await expect(github).toHaveAttribute("target", "_blank");
  await expect(github).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: /LinkedIn/ })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/sofiane-chadili-concepteur-developpeur-applications/",
  );

  const palette = await openPalette(page);
  await palette.getByRole("combobox").fill("github");
  await expect(palette.getByRole("option").first()).toContainText("Ouvrir mon profil GitHub");
});
