import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Checker, Correction, Mode } from "@/lib/coach";

export type Msg = {
  id: number; role: "user" | "assistant"; content: string; key?: string; bn?: string; source?: "ai" | "offline";
  corrections?: Correction[]; corrected?: string; checker?: Checker; checked?: boolean;
};
export type Scenario = "interview" | "shopping" | "presentation";
type S = {
  userId: string | null; mode: Mode; scenario: Scenario; chats: Record<string, Msg[]>; readAloud: boolean; talk: boolean; hydrated: boolean;
  setMode: (m: Mode) => void; setScenario: (s: Scenario) => void; setReadAloud: (v: boolean) => void; setTalk: (v: boolean) => void;
  setChat: (key: string, fn: (m: Msg[]) => Msg[]) => void; clearChat: (key: string) => void; ensureUser: (id: string) => void;
};

// Conversations are saved per mode, so they survive changing pages and refreshing the browser.
export const useCoach = create<S>()(persist((set) => ({
  userId: null, mode: "ask", scenario: "interview", chats: {}, readAloud: false, talk: false, hydrated: false,
  setMode: (mode) => set({ mode }), setScenario: (scenario) => set({ scenario }), setReadAloud: (readAloud) => set({ readAloud }), setTalk: (talk) => set({ talk }),
  setChat: (key, fn) => set((s) => ({ chats: { ...s.chats, [key]: fn(s.chats[key] ?? []).slice(-80) } })),
  clearChat: (key) => set((s) => { const c = { ...s.chats }; delete c[key]; return { chats: c }; }),
  ensureUser: (id) => set((s) => (s.userId === id ? s : { userId: id, chats: {} })),
}), {
  name: "fm_coach_v2", storage: createJSONStorage(() => localStorage), skipHydration: true,
  partialize: (s) => ({ userId: s.userId, mode: s.mode, scenario: s.scenario, chats: s.chats, readAloud: s.readAloud, talk: s.talk }) as unknown as S,
  onRehydrateStorage: () => () => { useCoach.setState({ hydrated: true }); },
}));
