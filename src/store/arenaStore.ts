import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import { saveMistakes, type MistakeIn } from "@/lib/mistakes";
import { ACCURACY_NEEDED, LEVELS, levelIndex } from "@/lib/arena";

export type RoundResult = { gameId: string; correct: number; total: number; xp: number; seconds: number; bestStreak: number; leveledUp: boolean; mistakes: MistakeIn[] };
type Core = { levelIdx: number; levelXp: number; totalXp: number; streak: number; lastActive: string | null; dailyXp: number; gamesToday: number; plays: Record<string, number>; acc: { c: number; t: number } };
type State = Core & {
  loaded: boolean; userId: string | null; roundsPlayed: number; lastGame: string | null; last: RoundResult | null; levelUpFrom: number | null; saveError: boolean;
  init: (userId: string, profileLevel: string | null) => Promise<void>;
  finishRound: (r: Omit<RoundResult, "leveledUp">) => Promise<void>;
  clearLevelUp: () => void; reset: () => void;
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => iso(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };

async function persist(userId: string, s: Core) {
  const { error } = await supabase.from("arena_progress").upsert({
    user_id: userId, level_idx: s.levelIdx, level_xp: s.levelXp, total_xp: s.totalXp, streak_days: s.streak, last_active_date: s.lastActive,
    daily_date: today(), daily_xp: s.dailyXp, games_today: s.gamesToday, plays: s.plays, acc_correct: s.acc.c, acc_total: s.acc.t, updated_at: new Date().toISOString(),
  });
  return !error;
}
const blank = (): Core => ({ levelIdx: 1, levelXp: 0, totalXp: 0, streak: 0, lastActive: null, dailyXp: 0, gamesToday: 0, plays: {}, acc: { c: 0, t: 0 } });

export const useArena = create<State>()((set, get) => ({
  ...blank(), loaded: false, userId: null, roundsPlayed: 0, lastGame: null, last: null, levelUpFrom: null, saveError: false,

  init: async (userId, profileLevel) => {
    if (get().loaded && get().userId === userId) return;
    const { data } = await supabase.from("arena_progress").select("*").eq("user_id", userId).maybeSingle();
    let s: Core;
    if (data) {
      const fresh = data.daily_date === today();
      const alive = data.last_active_date === today() || data.last_active_date === yesterday();
      s = { levelIdx: data.level_idx, levelXp: data.level_xp, totalXp: data.total_xp, streak: alive ? data.streak_days : 0, lastActive: data.last_active_date,
        dailyXp: fresh ? data.daily_xp : 0, gamesToday: fresh ? data.games_today : 0, plays: fresh ? (data.plays ?? {}) : {}, acc: { c: data.acc_correct, t: data.acc_total } };
    } else {
      s = { ...blank(), levelIdx: levelIndex(profileLevel) };
      await persist(userId, s);
    }
    const { count } = await supabase.from("game_rounds").select("id", { count: "exact", head: true }).eq("user_id", userId);
    set({ ...s, loaded: true, userId, roundsPlayed: count ?? 0 });
  },

  finishRound: async (r) => {
    const s = get(); if (!s.userId) return;
    const acc = { c: s.acc.c + r.correct, t: s.acc.t + r.total };
    let levelIdx = s.levelIdx, levelXp = s.levelXp + r.xp, levelUpFrom: number | null = null;
    const goal = LEVELS[levelIdx].goal;
    if (goal > 0 && levelXp >= goal && (acc.c / acc.t) * 100 >= ACCURACY_NEEDED) { levelUpFrom = levelIdx; levelIdx += 1; levelXp -= goal; }
    const streak = s.lastActive === today() ? Math.max(1, s.streak) : s.lastActive === yesterday() ? s.streak + 1 : 1;
    const next: Core = { levelIdx, levelXp, totalXp: s.totalXp + r.xp, streak, lastActive: today(), dailyXp: s.dailyXp + r.xp, gamesToday: s.gamesToday + 1, plays: { ...s.plays, [r.gameId]: (s.plays[r.gameId] ?? 0) + 1 }, acc };
    set({ ...next, roundsPlayed: s.roundsPlayed + 1, lastGame: r.gameId, levelUpFrom, last: { ...r, leveledUp: levelUpFrom !== null } });
    let ok = await persist(s.userId, next);
    const ins = await supabase.from("game_rounds").insert({ user_id: s.userId, game_id: r.gameId, level_idx: s.levelIdx, correct: r.correct, total: r.total, xp: r.xp, seconds: r.seconds });
    ok = ok && !ins.error;
    try { ok = (await saveMistakes(r.mistakes)) && ok; } catch { ok = false; }
    set({ saveError: !ok });
  },
  clearLevelUp: () => set({ levelUpFrom: null }),
  reset: () => set({ ...blank(), loaded: false, userId: null, roundsPlayed: 0, lastGame: null, last: null, levelUpFrom: null }),
}));

export const levelPct = (idx: number, xp: number) => { const g = LEVELS[idx].goal; return g ? Math.min(100, Math.round((xp / g) * 100)) : 100; };
export const accPct = (a: { c: number; t: number }) => (a.t ? Math.round((a.c / a.t) * 100) : 0);
