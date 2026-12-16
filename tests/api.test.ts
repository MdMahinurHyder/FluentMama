import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as coachPost } from "@/app/api/coach/route";
import { GET as ttsGet, POST as ttsPost } from "@/app/api/tts/route";

const req = (body: unknown, raw = false) => new Request("http://test/api", { method: "POST", body: raw ? (body as string) : JSON.stringify(body) });

beforeEach(() => {
  delete process.env.AI_API_KEY; delete process.env.AI_TTS_KEY; delete process.env.AI_TTS_ENABLED;
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false }))); // no real network: LanguageTool "fails"
});
afterEach(() => vi.unstubAllGlobals());

describe("POST /api/coach", () => {
  it("rejects invalid JSON", async () => {
    expect((await coachPost(req("not json", true))).status).toBe(400);
  });
  it("rejects an empty message list", async () => {
    expect((await coachPost(req({ messages: [], mode: "ask" }))).status).toBe(400);
  });
  it("falls back to the offline rule checker when no AI key or LanguageTool", async () => {
    const res = await coachPost(req({ messages: [{ role: "user", content: "i likes pizza" }], mode: "ask" }));
    const j = await res.json();
    expect(res.status).toBe(200);
    expect(j.source).toBe("offline");
    expect(j.checker).toBe("rules");
    expect(j.corrected).toBe("I like pizza");
    expect(j.corrections.length).toBeGreaterThan(0);
  });
  it("skips grammar checking for Bangla messages", async () => {
    const j = await (await coachPost(req({ messages: [{ role: "user", content: "আমি ভালো আছি" }], mode: "speak" }))).json();
    expect(j.corrections).toEqual([]);
  });
});

describe("/api/tts", () => {
  it("reports disabled by default", async () => {
    expect(await (await ttsGet()).json()).toEqual({ enabled: false });
  });
  it("returns 404 on POST when disabled", async () => {
    expect((await ttsPost(req({ text: "hello" }))).status).toBe(404);
  });
  it("validates the text when enabled", async () => {
    process.env.AI_TTS_ENABLED = "true"; process.env.AI_TTS_KEY = "test-key";
    expect((await ttsPost(req({ text: "" }))).status).toBe(400);
    expect((await ttsPost(req({ text: "x".repeat(701) }))).status).toBe(400);
  });
});
