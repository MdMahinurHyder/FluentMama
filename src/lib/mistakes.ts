import { supabase } from "./supabase";

export type MistakeIn = { source: "arena" | "coach"; topic: string; wrong: string; correct: string; reasonEn: string; reasonBn: string };

const norm = (s: string) => s.trim().replace(/\s+/g, " ");

// Saves mistakes WITHOUT duplicates: the same mistake only increases its counter ("Made 3 times").
export async function saveMistakes(list: MistakeIn[]): Promise<boolean> {
  if (!list.length) return true;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const seen = new Map<string, MistakeIn>(); // merge duplicates inside this batch first
  for (const m of list) {
    const wrong = norm(m.wrong), correct = norm(m.correct);
    if (!wrong || wrong.toLowerCase() === correct.toLowerCase()) continue;
    const k = [m.source, wrong.toLowerCase(), correct.toLowerCase()].join("|");
    if (!seen.has(k)) seen.set(k, { ...m, wrong, correct });
  }
  const items = [...seen.values()];
  if (!items.length) return true;
  const { error } = await supabase.rpc("save_mistakes", {
    items: items.map((m) => ({ source: m.source, topic: m.topic, wrong: m.wrong, correct: m.correct, reason_en: m.reasonEn, reason_bn: m.reasonBn })),
  });
  if (!error) return true;
  // Fallback (if the SQL update was not run yet): still avoid duplicates by checking first.
  for (const m of items) {
    const { data } = await supabase.from("mistakes").select("id").eq("user_id", user.id).eq("source", m.source).eq("wrong_text", m.wrong).eq("correct_text", m.correct).limit(1);
    if (!data?.length) await supabase.from("mistakes").insert({ user_id: user.id, source: m.source, topic: m.topic, wrong_text: m.wrong, correct_text: m.correct, reason_en: m.reasonEn, reason_bn: m.reasonBn });
  }
  return true;
}
// Topic names are stored in English; show the Bangla name when available.
export const topicLabel = (t: (k: string) => string, topic: string) => { const k = "tp." + topic; const v = t(k); return v === k ? topic : v; };
