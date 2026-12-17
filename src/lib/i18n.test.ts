import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fill, isLocale, localePath, plural, splitLocalePath } from "@/lib/i18n";
import { formatProjectCount } from "@/lib/project-filters";

describe("localePath / splitLocalePath", () => {
  it("le français reste sans préfixe, l'anglais est sous /en", () => {
    assert.equal(localePath("fr", "/"), "/");
    assert.equal(localePath("fr", "/projects/a"), "/projects/a");
    assert.equal(localePath("en", "/"), "/en");
    assert.equal(localePath("en", "/projects/a"), "/en/projects/a");
  });

  it("retrouve la langue et le chemin, inverse de localePath", () => {
    assert.deepEqual(splitLocalePath("/"), { locale: "fr", path: "/" });
    assert.deepEqual(splitLocalePath("/projects/a"), { locale: "fr", path: "/projects/a" });
    assert.deepEqual(splitLocalePath("/en"), { locale: "en", path: "/" });
    assert.deepEqual(splitLocalePath("/en/projects/a"), { locale: "en", path: "/projects/a" });
  });

  it("un segment inconnu n'est pas une langue", () => {
    assert.equal(isLocale("de"), false);
    assert.deepEqual(splitLocalePath("/enx/a"), { locale: "fr", path: "/enx/a" });
  });
});

describe("fill et plural", () => {
  it("remplace les clés connues et laisse visibles les autres", () => {
    assert.equal(fill("Projet {title} {x}", { title: "Telio" }), "Projet Telio {x}");
  });

  it("suit les règles de chaque langue : 0 au singulier en français, au pluriel en anglais", () => {
    const forms = { one: "un", other: "plusieurs" };
    assert.equal(plural("fr", 0, forms), "un");
    assert.equal(plural("en", 0, forms), "plusieurs");
    assert.equal(plural("en", 1, forms), "un");
    assert.equal(plural("fr", 2, forms), "plusieurs");
  });
});

describe("formatProjectCount", () => {
  const fr = { projects: { one: "projet", other: "projets" }, countOf: "{shown} {noun} sur {total}" };
  const en = { projects: { one: "project", other: "projects" }, countOf: "{shown} {noun} of {total}" };

  it("compte sans filtre, puis avec filtre", () => {
    assert.equal(formatProjectCount(3, 3, "fr", fr), "3 projets");
    assert.equal(formatProjectCount(1, 3, "fr", fr), "1 projet sur 3");
    assert.equal(formatProjectCount(0, 3, "en", en), "0 projects of 3");
  });
});
