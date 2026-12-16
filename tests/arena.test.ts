import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
import { ACCURACY_NEEDED, GAMES, LEVELS, levelIndex, reward, timerFor } from "@/lib/arena";
import { accPct, levelPct } from "@/store/arenaStore";

describe("levelIndex", () => {
  it("maps profile level names to an index", () => {
    expect(levelIndex("Beginner")).toBe(0);
    expect(levelIndex("Elementary")).toBe(1);
    expect(levelIndex("Intermediate")).toBe(2);
    expect(levelIndex("Advanced")).toBe(4);
  });
  it("falls back to Elementary for null or unknown names", () => {
    expect(levelIndex(null)).toBe(1);
    expect(levelIndex("Wizard")).toBe(1);
  });
});

describe("reward and timer", () => {
  const game = (id: string) => GAMES.find((g) => g.id === id)!;
  it("scales XP by the level multiplier", () => {
    expect(reward(game("word-match"), 0)).toBe(20);
    expect(reward(game("word-match"), 2)).toBe(30); // 20 * 1.5
    expect(reward(game("speed-quiz"), 4)).toBe(60); // 30 * 2
  });
  it("never lets a timer drop below 6 seconds", () => {
    for (const g of GAMES) for (let i = 0; i < LEVELS.length; i++) expect(timerFor(g, i)).toBeGreaterThanOrEqual(6);
  });
  it("gives harder levels shorter timers for the same game", () => {
    const g = game("word-match");
    expect(timerFor(g, 4)).toBeLessThan(timerFor(g, 0));
  });
});

describe("game data", () => {
  it("has unique game ids", () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
  });
  it("uses a sensible accuracy threshold", () => {
    expect(ACCURACY_NEEDED).toBeGreaterThan(0);
    expect(ACCURACY_NEEDED).toBeLessThanOrEqual(100);
  });
});

describe("progress helpers", () => {
  it("levelPct is capped at 100 and handles the last level", () => {
    expect(levelPct(0, 300)).toBe(50);
    expect(levelPct(0, 9999)).toBe(100);
    expect(levelPct(4, 0)).toBe(100); // advanced has no XP goal
  });
  it("accPct avoids dividing by zero", () => {
    expect(accPct({ c: 0, t: 0 })).toBe(0);
    expect(accPct({ c: 3, t: 4 })).toBe(75);
  });
});
