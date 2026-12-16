import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { searchCommands } from "@/features/command-palette/lib/search-commands";

const items = [
  { label: "Décisions d'archi", keywords: "adr" },
  { label: "Relais factures", keywords: "P-01 workflow automatisation" },
  { label: "Copier le lien de cette page" },
];

describe("searchCommands", () => {
  it("une requête vide rend tout, dans l'ordre", () => {
    assert.deepEqual(searchCommands(items, "  "), items);
  });

  it("ignore la casse et les accents", () => {
    assert.deepEqual(searchCommands(items, "DECISION").map((i) => i.label), ["Décisions d'archi"]);
  });

  it("cherche aussi dans les mots-clés", () => {
    assert.deepEqual(searchCommands(items, "p-01").map((i) => i.label), ["Relais factures"]);
  });

  it("exige chaque mot, dans n'importe quel ordre", () => {
    assert.deepEqual(searchCommands(items, "page lien").map((i) => i.label), ["Copier le lien de cette page"]);
    assert.deepEqual(searchCommands(items, "lien factures"), []);
  });
});
