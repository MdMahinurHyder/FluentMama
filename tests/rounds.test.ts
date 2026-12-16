import { describe, it, expect } from "vitest";
import { GAMES } from "@/lib/arena";
import { GRAMMAR } from "@/lib/questions";
import { WORDS } from "@/lib/words";
import { buildRound } from "@/lib/rounds";

describe("question bank integrity", () => {
  it("has 5 grammar levels, each question with a valid answer index", () => {
    expect(GRAMMAR).toHaveLength(5);
    GRAMMAR.forEach((level, li) =>
      level.forEach((g) => {
        expect(g.q, `level ${li}`).toContain("___");
        expect(g.a).toBeGreaterThanOrEqual(0);
        expect(g.a).toBeLessThan(g.opts.length);
        expect(new Set(g.opts).size, g.q).toBe(g.opts.length);
      }),
    );
  });
  it("has enough words at every level to build a vocab round", () => {
    for (let lv = 1; lv <= 5; lv++) expect(WORDS.filter((w) => w.lv === lv).length, `level ${lv}`).toBeGreaterThanOrEqual(5);
  });
});

describe("buildRound", () => {
  for (const game of GAMES) {
    for (let levelIdx = 0; levelIdx < 5; levelIdx++) {
      for (const lang of ["en", "bn"]) {
        it(`${game.id} / level ${levelIdx} / ${lang} builds valid questions`, () => {
          const round = buildRound(game, levelIdx, lang);
          expect(round.length).toBeGreaterThan(0);
          for (const q of round) {
            expect(q.id).toBeTruthy();
            expect(q.correctText).toBeTruthy();
            if (q.kind === "mcq") {
              expect(q.opts.length).toBeGreaterThanOrEqual(2);
              expect(q.a).toBeGreaterThanOrEqual(0); // indexOf would be -1 if the right answer got lost
              expect(q.a).toBeLessThan(q.opts.length);
              expect(new Set(q.opts).size).toBe(q.opts.length); // no duplicate choices
            } else {
              expect([...(q.chips ?? [])].sort()).toEqual((q.answer ?? "").split(" ").sort());
            }
          }
        });
      }
    }
  }

  it("fill-the-gap: the option at index a is the correct word", () => {
    const gap = GAMES.find((g) => g.kind === "gap")!;
    for (const q of buildRound(gap, 1, "en")) expect(q.opts[q.a]).toBe(q.correctText);
  });
  it("listen: the option at index a is the sentence that is spoken", () => {
    const listen = GAMES.find((g) => g.kind === "listen")!;
    for (const q of buildRound(listen, 2, "en")) expect(q.opts[q.a]).toBe(q.speak);
  });
});
