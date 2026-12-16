import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const rpc = vi.fn();
vi.mock("@/lib/supabase", () => ({ supabase: { auth: { getUser: (...a: unknown[]) => getUser(...a) }, rpc: (...a: unknown[]) => rpc(...a), from: vi.fn() } }));

import { saveMistakes, topicLabel, type MistakeIn } from "@/lib/mistakes";

const m = (over: Partial<MistakeIn> = {}): MistakeIn => ({ source: "arena", topic: "Articles", wrong: "a apple", correct: "an apple", reasonEn: "vowel", reasonBn: "স্বর", ...over });

beforeEach(() => {
  getUser.mockReset(); rpc.mockReset();
  getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
  rpc.mockResolvedValue({ error: null });
});

describe("saveMistakes", () => {
  it("succeeds without touching the database for an empty list", async () => {
    expect(await saveMistakes([])).toBe(true);
    expect(getUser).not.toHaveBeenCalled();
  });
  it("returns false when nobody is signed in", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect(await saveMistakes([m()])).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("merges duplicates in one batch and normalises whitespace/case", async () => {
    await saveMistakes([m(), m({ wrong: "  A   apple " }), m({ source: "coach" })]);
    const items = rpc.mock.calls[0][1].items as { source: string; wrong: string }[];
    expect(rpc).toHaveBeenCalledWith("save_mistakes", expect.anything());
    expect(items).toHaveLength(2); // same arena mistake merged; coach one kept
    expect(items[0].wrong).toBe("a apple");
  });
  it("skips entries where wrong equals correct", async () => {
    expect(await saveMistakes([m({ wrong: "Hello", correct: "hello" })])).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("topicLabel", () => {
  it("uses the translation when one exists, otherwise the topic itself", () => {
    expect(topicLabel((k) => (k === "tp.Articles" ? "আর্টিকেল" : k), "Articles")).toBe("আর্টিকেল");
    expect(topicLabel((k) => k, "Spelling")).toBe("Spelling");
  });
});
