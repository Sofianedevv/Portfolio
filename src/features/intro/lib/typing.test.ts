import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TYPING, typedLengths } from "@/features/intro/lib/typing";

describe("typedLengths", () => {
  it("rien n'est tapé avant le délai de départ", () => {
    assert.deepEqual(typedLengths(0, 10, 20), { title: 0, intro: 0, done: false });
  });

  it("tape le titre d'abord, sans toucher au paragraphe", () => {
    const { title, intro } = typedLengths(TYPING.startDelayMs + 3 * TYPING.titleCharMs, 10, 20);
    assert.equal(title, 3);
    assert.equal(intro, 0);
  });

  it("marque une pause après le titre, puis tape le paragraphe", () => {
    const titleEnd = TYPING.startDelayMs + 10 * TYPING.titleCharMs;
    assert.deepEqual(typedLengths(titleEnd + TYPING.pauseMs - 1, 10, 20), { title: 10, intro: 0, done: false });
    assert.equal(typedLengths(titleEnd + TYPING.pauseMs + 5 * TYPING.introCharMs, 10, 20).intro, 5);
  });

  it("s'arrête aux longueurs complètes et signale la fin", () => {
    assert.deepEqual(typedLengths(60_000, 10, 20), { title: 10, intro: 20, done: true });
  });
});
