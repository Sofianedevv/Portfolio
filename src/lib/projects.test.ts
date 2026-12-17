import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAdjacentProjects, getProjects, projectHref } from "@/lib/projects";

describe("getAdjacentProjects", () => {
  const slugs = getProjects("fr").map((project) => project.slug);
  const first = slugs[0] ?? "";
  const last = slugs.at(-1) ?? "";

  it("le premier projet n'a pas de précédent", () => {
    const { previous, next } = getAdjacentProjects("fr", first);
    assert.equal(previous, undefined);
    assert.equal(next?.slug, slugs[1]);
  });

  it("le dernier projet n'a pas de suivant (pas de boucle)", () => {
    const { previous, next } = getAdjacentProjects("fr", last);
    assert.equal(previous?.slug, slugs.at(-2));
    assert.equal(next, undefined);
  });

  it("un projet du milieu a ses deux voisins dans l'ordre du registre", () => {
    const { previous, next } = getAdjacentProjects("fr", slugs[1] ?? "");
    assert.equal(previous?.slug, first);
    assert.equal(next?.slug, slugs[2]);
  });

  it("un slug inconnu n'a aucun voisin", () => {
    assert.deepEqual(getAdjacentProjects("fr", "inconnu"), { previous: undefined, next: undefined });
  });

  it("le registre compte au moins trois projets pour que ces cas aient un sens", () => {
    assert.ok(slugs.length >= 3);
  });
});

describe("projectHref", () => {
  it("construit l'URL de la page projet, préfixée hors français", () => {
    assert.equal(projectHref("fr", "relais-factures"), "/projects/relais-factures");
    assert.equal(projectHref("en", "relais-factures"), "/en/projects/relais-factures");
  });
});

describe("getProjects en anglais", () => {
  it("garde l'ordre, les slugs, les vidéos et la stack, et traduit les textes", () => {
    const fr = getProjects("fr");
    const en = getProjects("en");
    assert.deepEqual(
      en.map((project) => [project.slug, project.stack, project.demos.desktop.available]),
      fr.map((project) => [project.slug, project.stack, project.demos.desktop.available]),
    );
    for (const [index, project] of en.entries()) {
      assert.notEqual(project.tagline, fr[index]?.tagline, `${project.slug} : accroche non traduite`);
    }
  });
});
