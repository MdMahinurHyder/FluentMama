import { NextResponse } from "next/server";

export const runtime = "nodejs";
const enabled = () => process.env.AI_TTS_ENABLED === "true" && Boolean(process.env.AI_TTS_KEY || process.env.AI_API_KEY);

// Optional high-quality voice. Works with services that offer an OpenAI-style /audio/speech endpoint.
export async function GET() { return NextResponse.json({ enabled: enabled() }); }

export async function POST(req: Request) {
  if (!enabled()) return NextResponse.json({ error: "disabled" }, { status: 404 });
  let text = "";
  try { text = String((await req.json()).text ?? ""); } catch { /* ignore */ }
  if (!text || text.length > 700) return NextResponse.json({ error: "bad text" }, { status: 400 });
  const base = (process.env.AI_TTS_BASE_URL || process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const key = process.env.AI_TTS_KEY || process.env.AI_API_KEY;
  try {
    const r = await fetch(`${base}/audio/speech`, {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.AI_TTS_MODEL || "tts-1", voice: process.env.AI_TTS_VOICE || "nova", input: text, response_format: "mp3" }),
    });
    if (!r.ok || !r.body) return NextResponse.json({ error: "tts failed" }, { status: 502 });
    return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "tts failed" }, { status: 502 }); }
}
