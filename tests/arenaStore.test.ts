import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => {
  const ok = { error: null };
  return { supabase: { auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) }, from: () => ({ upsert: async () => ok, insert: async () => ok }), rpc: async () => ok } };
});

import { useArena } from "@/store/arenaStore";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const round = (over = {}) => ({ gameId: "word-match", correct: 5, total: 5, xp: 100, seconds: 30, bestStreak: 5, mistakes: [], ...over });

beforeEach(() => { useArena.getState().reset(); useArena.setState({ userId: "u1", loaded: true }); });

describe("finishRound", () => {
  it("adds XP and counts the game", async () => {
    useArena.setState({ levelIdx: 0, levelXp: 0 });
    await useArena.getState().finishRound(round());
    const s = useArena.getState();
    expect(s.levelXp).toBe(100);
    expect(s.totalXp).toBe(100);
    expect(s.gamesToday).toBe(1);
    expect(s.plays["word-match"]).toBe(1);
    expect(s.saveError).toBe(false);
  });
  it("levels up when XP goal and accuracy are both met", async () => {
    useArena.setState({ levelIdx: 0, levelXp: 550, acc: { c: 9, t: 10 } });
    await useArena.getState().finishRound(round({ correct: 5, total: 5, xp: 100 }));
    const s = useArena.getState();
    expect(s.levelIdx).toBe(1);
    expect(s.levelXp).toBe(50); // 650 - 600 goal
    expect(s.last?.leveledUp).toBe(true);
  });
  it("does NOT level up when accuracy is too low", async () => {
    useArena.setState({ levelIdx: 0, levelXp: 550, acc: { c: 1, t: 10 } });
    await useArena.getState().finishRound(round({ correct: 1, total: 5, xp: 100 }));
    expect(useArena.getState().levelIdx).toBe(0);
  });
  it("never levels up past the final level", async () => {
    useArena.setState({ levelIdx: 4, levelXp: 0 });
    await useArena.getState().finishRound(round({ xp: 5000 }));
    expect(useArena.getState().levelIdx).toBe(4);
  });
  it("extends the streak after playing yesterday and resets after a gap", async () => {
    const y = new Date(); y.setDate(y.getDate() - 1);
    useArena.setState({ lastActive: iso(y), streak: 3 });
    await useArena.getState().finishRound(round());
    expect(useArena.getState().streak).toBe(4);

    const old = new Date(); old.setDate(old.getDate() - 5);
    useArena.setState({ lastActive: iso(old), streak: 9 });
    await useArena.getState().finishRound(round());
    expect(useArena.getState().streak).toBe(1);
  });
  it("does nothing when no user is loaded", async () => {
    useArena.setState({ userId: null });
    await useArena.getState().finishRound(round());
    expect(useArena.getState().totalXp).toBe(0);
  });
});
