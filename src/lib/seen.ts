// Remembers which questions the learner has already seen, so rounds do not repeat them (last 500).
const KEY = "fm_seen_v1";
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const isSeen = (id: string) => typeof window !== "undefined" && load().includes(id);
export const markSeen = (ids: string[]) => {
  if (typeof window === "undefined") return;
  const next = [...load().filter((x) => !ids.includes(x)), ...ids].slice(-500);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
};
