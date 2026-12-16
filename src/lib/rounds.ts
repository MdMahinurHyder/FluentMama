import { GRAMMAR, STORIES, type Bi, type G } from "./questions";
import { WORDS, type Word } from "./words";
import type { Game } from "./arena";
import { genGrammar } from "./generators";
import { EXTRA_STORIES } from "./stories2";
import { isSeen, markSeen } from "./seen";

export type RQ = {
  id: string; kind: "mcq" | "build"; prompt: Bi; passage?: string; speak?: string; opts: string[]; a: number;
  chips?: string[]; answer?: string; why: Bi; topic: string; shownText: string; correctText: string;
};
const shuf = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const POS_BN: Record<string, string> = { noun: "বিশেষ্য", verb: "ক্রিয়া", adjective: "বিশেষণ", adverb: "ক্রিয়াবিশেষণ" };
const filled = (g: G) => g.q.replace("___", g.opts[g.a]);

// ---- Grammar questions: a mix of the fixed bank (20%) and fresh generated questions (80%). Seen questions are avoided. ----
function nextG(levelIdx: number, used: Set<string>): G {
  for (let i = 0; i < 30; i++) {
    const g = Math.random() < 0.2 ? pick(GRAMMAR[levelIdx]) : genGrammar(levelIdx);
    if (used.has(g.q) || isSeen("g|" + g.q)) continue;
    used.add(g.q); return g;
  }
  const g = genGrammar(levelIdx); used.add(g.q); return g; // very unlikely: allow a repeat
}
function grammarSet(levelIdx: number, n: number): G[] {
  const used = new Set<string>(); const out: G[] = [];
  for (let i = 0; i < n; i++) out.push(nextG(levelIdx, used));
  markSeen(out.map((g) => "g|" + g.q));
  return out;
}

function gap(g: G, i: number): RQ {
  const order = shuf(g.opts.map((_, k) => k)); const opts = order.map((k) => g.opts[k]);
  return { id: `gap-${i}-${g.q}`, kind: "mcq", prompt: ["Choose the correct word", "সঠিক শব্দটি বাছুন"], passage: g.q, opts, a: order.indexOf(g.a), why: g.why, topic: g.topic, shownText: g.q, correctText: g.opts[g.a] };
}

// ---- Vocabulary: four question types (meaning, word from meaning, fill the gap, Bangla to English) ----
type VT = "mean" | "word" | "cloze" | "bn2en";
function vocab(levelIdx: number, lang: string, count: number): RQ[] {
  const lv = levelIdx + 1;
  const main = WORDS.filter((w) => w.lv === lv), adjacent = WORDS.filter((w) => Math.abs(w.lv - lv) === 1), near = WORDS.filter((w) => Math.abs(w.lv - lv) <= 1);
  const targets = [...shuf(main), ...shuf(adjacent).slice(0, Math.ceil(main.length / 3))];
  const cands: { w: Word; t: VT; id: string }[] = [];
  for (const w of targets) {
    const types: VT[] = ["mean", "word", "bn2en"];
    if (new RegExp(`\\b${w.w}\\b`, "i").test(w.ex)) types.push("cloze");
    for (const t of types) cands.push({ w, t, id: `voc-${t}-${w.w}` });
  }
  const order = shuf(cands); const chosen: typeof cands = []; const usedW = new Set<string>();
  for (const c of [...order.filter((x) => !isSeen(x.id)), ...order]) {
    if (chosen.length >= count) break;
    if (usedW.has(c.w.w)) continue;
    chosen.push(c); usedW.add(c.w.w);
  }
  markSeen(chosen.map((c) => c.id));
  const meaning = (x: Word) => (lang === "bn" ? x.bn : x.en);
  const distract = (w: Word) => [...shuf(near.filter((x) => x.w !== w.w && x.pos === w.pos)), ...shuf(near.filter((x) => x.w !== w.w && x.pos !== w.pos))];
  return chosen.map(({ w, t, id }) => {
    const why: Bi = [`“${w.w}” (${w.pos}) means “${w.en}”. Example: ${w.ex}`, `“${w.w}” (${POS_BN[w.pos] ?? w.pos}) মানে “${w.bn}”। উদাহরণ: ${w.ex}`];
    const base = { id, kind: "mcq" as const, why, topic: "Vocabulary" };
    if (t === "mean") {
      const opts = shuf([meaning(w), ...distract(w).filter((x) => meaning(x) !== meaning(w)).slice(0, 3).map(meaning)]);
      return { ...base, prompt: [`What does “${w.w}” mean?`, `“${w.w}” শব্দের অর্থ কী?`] as Bi, opts, a: opts.indexOf(meaning(w)), shownText: w.w, correctText: `${w.w} = ${meaning(w)}` };
    }
    if (t === "word") {
      const opts = shuf([w.w, ...distract(w).slice(0, 3).map((x) => x.w)]);
      return { ...base, prompt: ["Which word has this meaning?", "এই অর্থ কোন শব্দের?"] as Bi, opts, a: opts.indexOf(w.w), shownText: meaning(w), correctText: `${meaning(w)} = ${w.w}` };
    }
    if (t === "cloze") {
      const sentence = w.ex.replace(new RegExp(`\\b${w.w}\\b`, "i"), "___");
      const opts = shuf([w.w, ...distract(w).slice(0, 3).map((x) => x.w)]);
      return { ...base, prompt: ["Choose the word that fits the sentence", "বাক্যে যে শব্দটি বসবে সেটি বাছুন"] as Bi, opts, a: opts.indexOf(w.w), shownText: sentence, correctText: w.w };
    }
    const opts = shuf([w.w, ...distract(w).slice(0, 3).map((x) => x.w)]);
    return { ...base, prompt: [`Which English word means “${w.bn}”?`, `“${w.bn}” এর ইংরেজি কোনটি?`] as Bi, opts, a: opts.indexOf(w.w), shownText: w.bn, correctText: `${w.bn} = ${w.w}` };
  });
}

// ---- Sentence Builder: half from generated grammar sentences, half from the example sentences of words ----
function builder(levelIdx: number): RQ[] {
  const lv = levelIdx + 1;
  const items: { sentence: string; why: Bi }[] = grammarSet(levelIdx, 2).map((g) => ({ sentence: filled(g), why: [`Correct sentence: “${filled(g)}”. ${g.why[0]}`, `সঠিক বাক্য: “${filled(g)}”। ${g.why[1]}`] as Bi }));
  const exs = shuf(WORDS.filter((w) => Math.abs(w.lv - lv) <= 1 && w.ex.split(" ").length >= 4));
  const pickEx = [...exs.filter((w) => !isSeen("bld|" + w.ex)), ...exs].slice(0, 2);
  markSeen(pickEx.map((w) => "bld|" + w.ex));
  for (const w of pickEx) items.push({ sentence: w.ex, why: [`Correct sentence: “${w.ex}”. “${w.w}” means “${w.en}”.`, `সঠিক বাক্য: “${w.ex}”। “${w.w}” মানে “${w.bn}”।`] as Bi });
  const seen = new Set<string>();
  return items.filter((x) => !seen.has(x.sentence) && seen.add(x.sentence)).map((x, i) => {
    const words = x.sentence.split(" "); let chips = shuf(words); if (chips.join(" ") === x.sentence) chips = shuf(words);
    return { id: `bld-${i}-${x.sentence}`, kind: "build" as const, prompt: ["Put the words in the correct order", "শব্দগুলো সঠিক ক্রমে সাজান"] as Bi, opts: [], a: 0, chips, answer: x.sentence, why: x.why, topic: "Word order", shownText: chips.join(" / "), correctText: x.sentence };
  });
}

function listen(levelIdx: number): RQ[] {
  return grammarSet(levelIdx, 5).map((g, i) => {
    const all = g.opts.map((o) => g.q.replace("___", o)); const correct = filled(g); const opts = shuf(all);
    return { id: `lis-${i}-${correct}`, kind: "mcq" as const, prompt: ["Listen and choose the sentence you hear", "শুনে যে বাক্যটি শুনলেন সেটি বাছুন"] as Bi, speak: correct, opts, a: opts.indexOf(correct),
      why: [`The sentence was: “${correct}”. ${g.why[0]}`, `বাক্যটি ছিল: “${correct}”। ${g.why[1]}`] as Bi, topic: "Listening", shownText: "🔊", correctText: correct };
  });
}

function story(levelIdx: number): RQ[] {
  const lv = Math.min(Math.max(levelIdx, 2), 4);
  const pool = [STORIES[lv], ...(EXTRA_STORIES[lv] ?? [])].filter(Boolean);
  const fresh = pool.filter((s) => !isSeen("sto|" + s.passage.slice(0, 40)));
  const s = pick(fresh.length ? fresh : pool);
  markSeen(["sto|" + s.passage.slice(0, 40)]);
  return s.qs.map(([q, opts, a, e, b], i) => {
    const order = shuf(opts.map((_, k) => k)); const o = order.map((k) => opts[k]);
    return { id: `sto-${i}-${q}`, kind: "mcq" as const, prompt: [q, q] as Bi, passage: s.passage, opts: o, a: order.indexOf(a), why: [e, b] as Bi, topic: "Reading", shownText: q, correctText: opts[a] };
  });
}

export function buildRound(game: Game, levelIdx: number, lang: string): RQ[] {
  switch (game.kind) {
    case "gap": return grammarSet(levelIdx, 5).map(gap);
    case "vocab": return vocab(levelIdx, lang, 5);
    case "builder": return builder(levelIdx);
    case "listen": return listen(levelIdx);
    case "story": return story(levelIdx);
    default: return shuf([...grammarSet(levelIdx, 4).map(gap), ...vocab(levelIdx, lang, 4)]); // speed quiz
  }
}
