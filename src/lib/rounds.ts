import { GRAMMAR, STORIES, type Bi, type G } from "./questions";
import { WORDS } from "./words";
import type { Game } from "./arena";

export type RQ = {
  id: string; kind: "mcq" | "build"; prompt: Bi; passage?: string; speak?: string; opts: string[]; a: number;
  chips?: string[]; answer?: string; why: Bi; topic: string; shownText: string; correctText: string;
};
const shuf = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const POS_BN: Record<string, string> = { noun: "বিশেষ্য", verb: "ক্রিয়া", adjective: "বিশেষণ", adverb: "ক্রিয়াবিশেষণ" };
const filled = (g: G) => g.q.replace("___", g.opts[g.a]);

function gap(g: G, i: number): RQ {
  const order = shuf(g.opts.map((_, k) => k)); const opts = order.map((k) => g.opts[k]);
  return { id: `gap-${i}-${g.q}`, kind: "mcq", prompt: ["Choose the correct word", "সঠিক শব্দটি বাছুন"], passage: g.q, opts, a: order.indexOf(g.a), why: g.why, topic: g.topic, shownText: g.q, correctText: g.opts[g.a] };
}
function vocab(levelIdx: number, lang: string, count: number): RQ[] {
  const lv = levelIdx + 1;
  const pool = WORDS.filter((w) => w.lv === lv);
  const near = WORDS.filter((w) => Math.abs(w.lv - lv) <= 1);
  return shuf(pool).slice(0, count).map((w, i) => {
    const meaning = (x: typeof w) => (lang === "bn" ? x.bn : x.en);
    const wrong = shuf(near.filter((x) => x.w !== w.w && meaning(x) !== meaning(w))).slice(0, 3).map(meaning);
    const opts = shuf([meaning(w), ...wrong]);
    return { id: `voc-${i}-${w.w}`, kind: "mcq" as const, prompt: [`What does “${w.w}” mean?`, `“${w.w}” শব্দের অর্থ কী?`] as Bi, opts, a: opts.indexOf(meaning(w)),
      why: [`“${w.w}” (${w.pos}) means “${w.en}”. Example: ${w.ex}`, `“${w.w}” (${POS_BN[w.pos] ?? w.pos}) মানে “${w.bn}”। উদাহরণ: ${w.ex}`] as Bi, topic: "Vocabulary", shownText: `${w.w}`, correctText: `${w.w} = ${meaning(w)}` };
  });
}
function builder(levelIdx: number): RQ[] {
  return shuf(GRAMMAR[levelIdx]).slice(0, 4).map((g, i) => {
    const sentence = filled(g); const words = sentence.split(" ");
    let chips = shuf(words); if (chips.join(" ") === sentence) chips = shuf(words);
    return { id: `bld-${i}-${sentence}`, kind: "build" as const, prompt: ["Put the words in the correct order", "শব্দগুলো সঠিক ক্রমে সাজান"] as Bi, opts: [], a: 0, chips, answer: sentence,
      why: [`Correct sentence: “${sentence}”. ${g.why[0]}`, `সঠিক বাক্য: “${sentence}”। ${g.why[1]}`] as Bi, topic: "Word order", shownText: chips.join(" / "), correctText: sentence };
  });
}
function listen(levelIdx: number): RQ[] {
  return shuf(GRAMMAR[levelIdx]).slice(0, 5).map((g, i) => {
    const all = g.opts.map((o) => g.q.replace("___", o)); const correct = filled(g);
    const opts = shuf(all);
    return { id: `lis-${i}-${correct}`, kind: "mcq" as const, prompt: ["Listen and choose the sentence you hear", "শুনে যে বাক্যটি শুনলেন সেটি বাছুন"] as Bi, speak: correct, opts, a: opts.indexOf(correct),
      why: [`The sentence was: “${correct}”. ${g.why[0]}`, `বাক্যটি ছিল: “${correct}”। ${g.why[1]}`] as Bi, topic: "Listening", shownText: "🔊", correctText: correct };
  });
}
function story(levelIdx: number): RQ[] {
  const s = STORIES[Math.min(Math.max(levelIdx, 2), 4)];
  return s.qs.map(([q, opts, a, e, b], i) => {
    const order = shuf(opts.map((_, k) => k)); const o = order.map((k) => opts[k]);
    return { id: `sto-${i}-${q}`, kind: "mcq" as const, prompt: [q, q] as Bi, passage: s.passage, opts: o, a: order.indexOf(a), why: [e, b] as Bi, topic: "Reading", shownText: q, correctText: opts[a] };
  });
}

export function buildRound(game: Game, levelIdx: number, lang: string): RQ[] {
  switch (game.kind) {
    case "gap": return shuf(GRAMMAR[levelIdx]).slice(0, 5).map(gap);
    case "vocab": return vocab(levelIdx, lang, 5);
    case "builder": return builder(levelIdx);
    case "listen": return listen(levelIdx);
    case "story": return story(levelIdx);
    default: return shuf([...shuf(GRAMMAR[levelIdx]).slice(0, 4).map(gap), ...vocab(levelIdx, lang, 4)]);
  }
}
