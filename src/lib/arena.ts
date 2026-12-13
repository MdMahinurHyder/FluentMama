import { BookOpen, Headphones, Layers, PenLine, TextCursorInput, Zap, type LucideIcon } from "lucide-react";

export const DAILY_TARGET = 100; // XP per day
export const ACCURACY_NEEDED = 80; // % accuracy needed to level up

// Every level has a shorter timer, fewer hints and harder questions.
export const LEVELS = [
  { id: "beginner", goal: 600, timer: 25, hints: 3, mult: 1 },
  { id: "elementary", goal: 2000, timer: 20, hints: 3, mult: 1 },
  { id: "intermediate", goal: 4000, timer: 12, hints: 2, mult: 1.5 },
  { id: "upper", goal: 7000, timer: 10, hints: 2, mult: 1.75 },
  { id: "advanced", goal: 0, timer: 8, hints: 1, mult: 2 },
];
export const levelIndex = (name: string | null) => ({ Beginner: 0, Elementary: 1, Intermediate: 2, Advanced: 4 } as Record<string, number>)[name ?? ""] ?? 1;

export type Kind = "gap" | "vocab" | "builder" | "listen" | "speed" | "story";
export type Game = { id: string; kind: Kind; skill: string; base: number; limit: number; icon: LucideIcon; minLevel: number; timerMult: number };
export const GAMES: Game[] = [
  { id: "word-match", kind: "vocab", skill: "Vocabulary", base: 20, limit: 3, icon: Layers, minLevel: 0, timerMult: 1 },
  { id: "sentence-builder", kind: "builder", skill: "Grammar", base: 25, limit: 3, icon: PenLine, minLevel: 0, timerMult: 3 },
  { id: "fill-the-gap", kind: "gap", skill: "Grammar", base: 20, limit: 3, icon: TextCursorInput, minLevel: 0, timerMult: 1 },
  { id: "listen-and-pick", kind: "listen", skill: "Listening", base: 25, limit: 2, icon: Headphones, minLevel: 0, timerMult: 1.5 },
  { id: "speed-quiz", kind: "speed", skill: "Mixed", base: 30, limit: 2, icon: Zap, minLevel: 0, timerMult: 0.6 },
  { id: "story-challenge", kind: "story", skill: "Reading", base: 30, limit: 2, icon: BookOpen, minLevel: 2, timerMult: 4 },
];
export const reward = (g: Game, levelIdx: number) => Math.round(g.base * LEVELS[levelIdx].mult);
export const timerFor = (g: Game, levelIdx: number) => Math.max(6, Math.round(LEVELS[levelIdx].timer * g.timerMult));
