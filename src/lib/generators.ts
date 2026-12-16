import type { G } from "./questions";

// Question generators: each call builds a NEW grammar question, so rounds are never the same.
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuf = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const lc = (s: string) => (s === "I" ? s : s[0].toLowerCase() + s.slice(1));
const wrongs = (right: string, cands: string[]) => {
  const out: string[] = [];
  for (const c of [...cands, `${right}s`, `${right}ed`, `to ${right}`, `${right}ing`]) if (c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, 3);
};
// a = 0 means the first option is correct. The round builder shuffles the options.
const mk = (q: string, right: string, cands: string[], topic: string, e: string, b: string): G => ({ q, opts: [right, ...wrongs(right, cands)], a: 0, topic, why: [e, b] });

type VF = { s: string; ing: string; past: string; pp: string };
const V: Record<string, VF> = {
  eat: { s: "eats", ing: "eating", past: "ate", pp: "eaten" }, drink: { s: "drinks", ing: "drinking", past: "drank", pp: "drunk" },
  read: { s: "reads", ing: "reading", past: "read", pp: "read" }, play: { s: "plays", ing: "playing", past: "played", pp: "played" },
  watch: { s: "watches", ing: "watching", past: "watched", pp: "watched" }, go: { s: "goes", ing: "going", past: "went", pp: "gone" },
  study: { s: "studies", ing: "studying", past: "studied", pp: "studied" }, make: { s: "makes", ing: "making", past: "made", pp: "made" },
  write: { s: "writes", ing: "writing", past: "wrote", pp: "written" }, buy: { s: "buys", ing: "buying", past: "bought", pp: "bought" },
  see: { s: "sees", ing: "seeing", past: "saw", pp: "seen" }, take: { s: "takes", ing: "taking", past: "took", pp: "taken" },
  work: { s: "works", ing: "working", past: "worked", pp: "worked" }, cook: { s: "cooks", ing: "cooking", past: "cooked", pp: "cooked" },
  visit: { s: "visits", ing: "visiting", past: "visited", pp: "visited" }, clean: { s: "cleans", ing: "cleaning", past: "cleaned", pp: "cleaned" },
  learn: { s: "learns", ing: "learning", past: "learned", pp: "learned" }, swim: { s: "swims", ing: "swimming", past: "swam", pp: "swum" },
  travel: { s: "travels", ing: "traveling", past: "traveled", pp: "traveled" }, help: { s: "helps", ing: "helping", past: "helped", pp: "helped" },
  open: { s: "opens", ing: "opening", past: "opened", pp: "opened" }, send: { s: "sends", ing: "sending", past: "sent", pp: "sent" },
  repair: { s: "repairs", ing: "repairing", past: "repaired", pp: "repaired" }, solve: { s: "solves", ing: "solving", past: "solved", pp: "solved" },
  speak: { s: "speaks", ing: "speaking", past: "spoke", pp: "spoken" },
};
const base = (v: string) => v;
const BASE_OBJ: [string, string][] = [["eat", "rice every day"], ["drink", "tea in the morning"], ["read", "a book at night"], ["play", "football after school"], ["watch", "TV in the evening"], ["go", "to school by bus"], ["cook", "dinner at home"], ["study", "English every day"], ["work", "in a bank"], ["clean", "the room on Sundays"]];

/* ---------------- Level 0: Beginner ---------------- */
const SUB_BE: [string, string][] = [["I", "am"], ["He", "is"], ["She", "is"], ["It", "is"], ["We", "are"], ["You", "are"], ["They", "are"], ["My mother", "is"], ["The children", "are"], ["My friends", "are"], ["Rina", "is"], ["The cat", "is"]];
const PRED = ["a student", "at school", "happy", "in the kitchen", "very tall", "from Dhaka", "ready", "tired", "at home", "late today"];
const toBe = (): G => { const [s, v] = pick(SUB_BE); return mk(`${s} ___ ${pick(PRED)}.`, v, ["am", "is", "are", "be"], "Verb to be", `With '${s}' we use '${v}'.`, `‘${s}’ এর সাথে ‘${v}’ বসে।`); };
const ART_A = ["book", "dog", "cat", "pen", "table", "bag", "car", "house", "teacher", "bus", "chair", "doctor", "banana", "window"];
const ART_AN = ["apple", "egg", "orange", "umbrella", "elephant", "idea", "onion", "owl", "ice cream", "actor", "airport", "engineer"];
const article = (): G => {
  const an = Math.random() < 0.5; const n = pick(an ? ART_AN : ART_A); const r = an ? "an" : "a";
  return mk(`${pick(["I have", "She has", "He wants", "We see", "They need"])} ___ ${n}.`, r, ["a", "an", "two", "many"], "Articles",
    `'${n}' starts with a ${an ? "vowel" : "consonant"} sound, so we use '${r}'.`, `‘${n}’ ${an ? "স্বরধ্বনি" : "ব্যঞ্জনধ্বনি"} দিয়ে শুরু, তাই ‘${r}’ বসে।`);
};
const PLUR: [string, string, string[]][] = [["dog", "dogs", ["dog", "doges", "dogies"]], ["cat", "cats", ["cates", "cat", "catses"]], ["book", "books", ["bookes", "book", "bookies"]],
  ["box", "boxes", ["boxs", "box", "boxies"]], ["bus", "buses", ["buss", "bus", "busies"]], ["watch", "watches", ["watchs", "watchies", "watch"]], ["baby", "babies", ["babys", "babyes", "baby"]],
  ["child", "children", ["childs", "childes", "childrens"]], ["man", "men", ["mans", "manes", "mens"]], ["woman", "women", ["womans", "womanes", "womens"]],
  ["foot", "feet", ["foots", "feets", "footes"]], ["tooth", "teeth", ["tooths", "toothes", "teeths"]], ["city", "cities", ["citys", "cityes", "city"]], ["leaf", "leaves", ["leafs", "leafes", "leaf"]]];
const plural = (): G => { const [s, p, w] = pick(PLUR); return mk(`${pick(["There are two", "I can see three", "She has four", "We need five"])} ___.`, p, w, "Plurals", `The plural of '${s}' is '${p}'.`, `‘${s}’ এর বহুবচন ‘${p}’।`); };
const presentBase = (): G => {
  const [v, o] = pick(BASE_OBJ); const s = pick(["I", "You", "We", "They"]); const f = V[v];
  return mk(`${s} ___ ${o}.`, v, [f.s, f.ing, f.past, f.pp], "Present simple", `'${s}' takes the base verb '${v}' (no -s).`, `‘${s}’ এর সাথে -s ছাড়া verb এর মূল রূপ ‘${v}’ বসে।`);
};
const doQ = (): G => {
  const pl = Math.random() < 0.5; const s = pick(pl ? ["you", "they", "we", "your parents", "the students"] : ["he", "she", "your brother", "the teacher", "Rina"]);
  const r = pl ? "Do" : "Does"; const rest = pick(["like tea", "play cricket", "live here", "speak English", "work here", "have a car"]);
  return mk(`___ ${s} ${rest}?`, r, ["Do", "Does", "Is", "Are"], "Questions", `With '${s}' a present simple question starts with '${r}'.`, `‘${s}’ এর সাথে present simple প্রশ্ন ‘${r}’ দিয়ে শুরু হয়।`);
};

/* ---------------- Level 1: Elementary ---------------- */
const thirdPerson = (): G => {
  const [v, o] = pick(BASE_OBJ); const s = pick(["He", "She", "My brother", "The teacher", "Rina", "My mother", "Our neighbour", "Her father"]); const f = V[v];
  return mk(`${s} ___ ${o}.`, f.s, [v, f.ing, f.past], "Present simple", `'${s}' is third person singular, so the verb takes -s or -es: '${f.s}'.`, `‘${s}’ তৃতীয় পুরুষ একবচন, তাই verb এ -s বা -es যোগ হয়: ‘${f.s}’।`);
};
const PAST_OBJ: [string, string][] = [["visit", "my grandmother"], ["buy", "a new phone"], ["see", "a good film"], ["go", "to the market"], ["eat", "fish for lunch"], ["write", "a long letter"], ["take", "a photo"], ["play", "cricket"], ["watch", "a match"], ["clean", "the room"], ["cook", "dinner"], ["help", "my friend"]];
const pastSimple = (): G => {
  const [v, o] = pick(PAST_OBJ); const s = pick(["I", "She", "They", "We", "He"]); const t = pick(["Yesterday", "Last night", "Last week", "Two days ago", "Last year"]); const f = V[v];
  return mk(`${t}, ${lc(s)} ___ ${o}.`, f.past, [v, f.ing, f.pp !== f.past ? f.pp : f.s, f.s], "Past simple", `'${t.toLowerCase()}' shows a finished time, so we use the past form '${f.past}'.`, `‘${t.toLowerCase()}’ শেষ হয়ে যাওয়া সময় বোঝায়, তাই past form ‘${f.past}’ বসে।`);
};
const BE_SUB: [string, string][] = [["I", "am"], ["He", "is"], ["She", "is"], ["We", "are"], ["They", "are"], ["My sister", "is"], ["The children", "are"]];
const presentCont = (): G => {
  const [s, be] = pick(BE_SUB); const [v, o] = pick([["read", "a book"], ["play", "football"], ["cook", "dinner"], ["watch", "TV"], ["study", "English"], ["write", "an email"], ["drink", "tea"], ["clean", "the kitchen"]]);
  const m = pick(["Right now,", "At the moment,", "Look!", "Listen!"]); const f = V[v]; const sub = m.endsWith(",") ? lc(s) : s;
  const others = ["am", "is", "are"].filter((b) => b !== be);
  return mk(`${m} ${sub} ___ ${o}.`, `${be} ${f.ing}`, [`${others[0]} ${f.ing}`, `${others[1]} ${f.ing}`, f.s, v], "Present continuous", `'${m.replace(/[,!]/g, "")}' shows an action happening now, so we use '${be} + ${f.ing}'.`, `এখন ঘটছে এমন কাজ বোঝাতে ‘${be} + ${f.ing}’ বসে।`);
};
const TIME: [string, string][] = [["five o'clock", "at"], ["night", "at"], ["noon", "at"], ["Monday", "on"], ["my birthday", "on"], ["Friday morning", "on"], ["July", "in"], ["2024", "in"], ["the morning", "in"], ["summer", "in"], ["the evening", "in"]];
const RULE: Record<string, [string, string]> = { at: ["clock times and 'night'", "ঘড়ির সময় ও ‘night’ এর সাথে"], on: ["days and dates", "বার ও তারিখের সাথে"], in: ["months, years, seasons and parts of the day", "মাস, বছর, ঋতু ও দিনের অংশের সাথে"] };
const timePrep = (): G => { const [x, p] = pick(TIME); return mk(`${pick(["The class starts", "The shop opens", "The film begins", "We meet"])} ___ ${x}.`, p, ["at", "on", "in", "by"], "Prepositions of time", `We use '${p}' with ${RULE[p][0]}.`, `${RULE[p][1]} ‘${p}’ বসে।`); };
const ADJ: [string, string, string][] = [["tall", "taller", "tallest"], ["big", "bigger", "biggest"], ["happy", "happier", "happiest"], ["fast", "faster", "fastest"], ["good", "better", "best"], ["hot", "hotter", "hottest"],
  ["small", "smaller", "smallest"], ["easy", "easier", "easiest"], ["beautiful", "more beautiful", "most beautiful"], ["expensive", "more expensive", "most expensive"], ["interesting", "more interesting", "most interesting"]];
const comparative = (): G => {
  const [a, c, s] = pick(ADJ); const long = c.startsWith("more"); const alt = a === "good" ? "gooder" : long ? a + "er" : "more " + a;
  if (Math.random() < 0.5) return mk(`${pick(["Rina is", "My bag is", "This road is", "Our house is"])} ___ than ${pick(["Sara", "yours", "that one", "theirs"])}.`, c, [a, s, alt], "Comparatives", `We compare two things with '${c}' and 'than'.`, `দুটি জিনিসের তুলনায় ‘${c}’ ও ‘than’ বসে।`);
  return mk(`${pick(["She is the", "This is the", "He is the"])} ___ ${pick(["student in the class", "shop in town", "player in the team"])}.`, s, [a, c, alt], "Comparatives", `Among three or more things we use the superlative '${s}'.`, `তিন বা তার বেশির মধ্যে তুলনায় superlative ‘${s}’ বসে।`);
};
const THERE: [string, string][] = [["milk", "is"], ["rice", "is"], ["water", "is"], ["bread", "is"], ["books", "are"], ["apples", "are"], ["chairs", "are"], ["students", "are"]];
const thereIs = (): G => { const [n, v] = pick(THERE); return mk(`There ___ some ${n} ${pick(["on the table", "in the bag", "in the room", "in the fridge"])}.`, v, ["is", "are", "am", "be"], "There is / are", `'${n}' is ${v === "is" ? "uncountable" : "plural"}, so we use '${v}'.`, `‘${n}’ ${v === "is" ? "গণনাযোগ্য নয়" : "বহুবচন"}, তাই ‘${v}’ বসে।`); };


const HAVE_OBJ = ["a new bag", "two brothers", "a big house", "a red pen", "blue eyes", "a small shop"];
const haveHas = (): G => { const [s, r] = pick([["I", "have"], ["You", "have"], ["He", "has"], ["She", "has"], ["We", "have"], ["They", "have"], ["My father", "has"], ["The children", "have"]]); return mk(`${s} ___ ${pick(HAVE_OBJ)}.`, r, ["have", "has", "is", "are"], "Present simple", `With '${s}' we use '${r}'.`, `‘${s}’ এর সাথে ‘${r}’ বসে।`); };
const POSS: [string, string, string, string[]][] = [["I", "like", "my", ["I", "me", "mine"]], ["You", "like", "your", ["you", "yours", "yourself"]], ["He", "likes", "his", ["he", "him", "himself"]], ["She", "likes", "her", ["she", "hers", "herself"]], ["We", "like", "our", ["we", "us", "ours"]], ["They", "like", "their", ["they", "them", "theirs"]]];
const possessive = (): G => { const [s, v, r, w] = pick(POSS); return mk(`${s} ${v} ___ ${pick(["new phone", "school", "family", "teacher", "bag"])}.`, r, w, "Possessives", `To show that something belongs to '${s}', we use '${r}'.`, `‘${s}’ এর মালিকানা বোঝাতে ‘${r}’ বসে।`); };

const ING_ADV = ["admit", "deny", "risk", "postpone", "suggest"]; const TO_ADV = ["refuse", "manage", "afford", "pretend", "fail"];
const gerInfAdv = (): G => {
  const ing = Math.random() < 0.5; const b = pick(ing ? ING_ADV : TO_ADV); const [v, o] = pick(OBJ); const f = V[v]; const sub = pick(["She", "He", "They", "We", "My brother"]);
  const plural = ["They", "We"].includes(sub); const verb = b.endsWith("y") ? b : plural ? b : b + (/(s|sh|ch|x)$/.test(b) ? "es" : "s");
  const right = ing ? f.ing : `to ${v}`; const cands = ing ? [`to ${v}`, v, f.past] : [f.ing, v, f.past];
  return mk(`${sub} ${verb} ___ ${o}.`, right, cands, "Gerunds and infinitives", `After '${b}' we use ${ing ? "the -ing form" : "'to' + the base verb"}.`, `‘${b}’ এর পরে ${ing ? "verb+ing" : "‘to’ + verb এর মূল রূপ"} বসে।`);
};
const futurePerfProg = (): G => {
  const [v, o] = pick(PAST_OBJ); const f = V[v]; const s = pick(["she", "he", "they", "my brother"]); const t = pick(["By tomorrow evening", "By the end of the year", "By next Friday", "By the time you arrive"]);
  return mk(`${t}, ${s} ___ ${o}.`, `will have ${f.pp}`, [`will ${v}`, `has ${f.pp}`, `is ${f.ing}`], "Future perfect", `'${t.split(",")[0].toLowerCase()}' gives a future deadline, so we use 'will have + ${f.pp}'.`, `ভবিষ্যতের সময়সীমা বোঝাতে ‘will have + ${f.pp}’ বসে।`);
};
const pastPerfProg = (): G => {
  const [v, o] = pick(PAST_OBJ); const f = V[v]; const s = pick(["she", "he", "they", "my brother"]); const t = pick(["we arrived", "I called", "the guests came", "the bell rang"]);
  return mk(`By the time ${t}, ${s} ___ ${o} already.`, `had ${f.pp}`, [`has ${f.pp}`, f.past !== f.pp ? f.past : `${v}`, `was ${f.ing}`], "Past perfect", `The action was finished before '${t}', so we use 'had + ${f.pp}'.`, `‘${t}’ এর আগেই কাজটি শেষ হয়েছিল, তাই ‘had + ${f.pp}’ বসে।`);
};
const ADJ_R = ["happy", "tired", "busy", "ready", "late", "hungry"];
const reportedProg = (): G => {
  const s = pick(["She", "He"]); const p = s === "She" ? "she" : "he";
  if (Math.random() < 0.5) { const a = pick(ADJ_R); return mk(`${s} said, “I am ${a}.” → ${s} said that ${p} ___ ${a}.`, "was", ["is", "am", "were"], "Reported speech", "In reported speech the tense moves one step back: 'am' becomes 'was'.", "Reported speech এ tense এক ধাপ পিছিয়ে যায়: ‘am’ হয় ‘was’।"); }
  const [v, o] = pick(BASE_OBJ); const f = V[v];
  return mk(`${s} said, “I ${v} ${o}.” → ${s} said that ${p} ___ ${o}.`, f.past, [v, f.s, `was ${f.ing}`], "Reported speech", `In reported speech the present simple moves back to the past simple: '${f.past}'.`, `Reported speech এ present simple পিছিয়ে past simple (‘${f.past}’) হয়।`);
};

/* explicit entries: [question, right, wrong options, topic, why (English), why (Bangla)] */
type E = [string, string, string[], string, string, string];
const fromList = (list: E[]) => (): G => { const [q, r, w, t, e, b] = pick(list); return mk(q, r, w, t, e, b); };
const COL1 = fromList([
  ["I ___ my homework every evening.", "do", ["make", "take", "say"], "Collocations", "We say 'do homework'.", "আমরা ‘do homework’ বলি।"],
  ["Please ___ a photo of us.", "take", ["make", "do", "say"], "Collocations", "We say 'take a photo'.", "আমরা ‘take a photo’ বলি।"],
  ["Can you ___ a cup of tea?", "make", ["do", "take", "say"], "Collocations", "We say 'make tea'.", "আমরা ‘make tea’ বলি।"],
  ["He always ___ the truth.", "tells", ["says", "speaks", "talks"], "Collocations", "We say 'tell the truth'.", "আমরা ‘tell the truth’ বলি।"],
  ["She ___ English very well.", "speaks", ["says", "tells", "talks"], "Collocations", "We say 'speak English'.", "আমরা ‘speak English’ বলি।"],
  ["Let us ___ a plan for the trip.", "make", ["do", "take", "say"], "Collocations", "We say 'make a plan'.", "আমরা ‘make a plan’ বলি।"],
]);

/* ---------------- Level 2: Intermediate ---------------- */
const PP_VP = ["lived in Dhaka", "worked here", "known him", "studied English", "been a teacher", "owned this shop"];
const SINCE = ["2019", "Monday", "last year", "January", "I was a child"]; const FOR = ["five years", "two weeks", "a long time", "three hours", "ten minutes"];
const presentPerfect = (): G => {
  const [s, h] = pick([["I", "have"], ["She", "has"], ["They", "have"], ["He", "has"], ["We", "have"]]); const since = Math.random() < 0.5; const ph = pick(since ? SINCE : FOR);
  const r = since ? "since" : "for";
  return mk(`${s} ${h} ${pick(PP_VP)} ___ ${ph}.`, r, ["for", "since", "from", "during"], "Present perfect", `'${r}' goes with ${since ? "a starting point in time" : "a length of time"}.`, `${since ? "শুরুর সময়ের" : "সময়ের পরিমাণের"} সাথে ‘${r}’ বসে।`);
};
const NP: [string, boolean][] = [["The letter", false], ["The letters", true], ["The window", false], ["The rooms", true], ["This book", false], ["These songs", true], ["The bridge", false], ["The cars", true]];
const PASS_V = ["write", "clean", "repair", "send", "open", "make", "see", "take"];
const MARK: [string, string][] = [["every day", "pres"], ["yesterday", "past"], ["already", "perf"], ["tomorrow", "fut"]];
const passive = (): G => {
  const [np, pl] = pick(NP); const v = pick(PASS_V); const [mk_, ten] = pick(MARK);
  const form = { pres: pl ? "are" : "is", past: pl ? "were" : "was", perf: pl ? "have been" : "has been", fut: "will be" }[ten as "pres"]!;
  const all = [pl ? "are" : "is", pl ? "were" : "was", pl ? "have been" : "has been", "will be"];
  const ex = ten === "pres" ? "a regular, repeated action" : ten === "past" ? "a finished past action" : ten === "perf" ? "an action that is already done" : "a future action";
  return mk(`${np} ___ ${V[v].pp} by my sister ${mk_}.`, form, all, "Passive voice", `'${mk_}' shows ${ex}, so the passive uses '${form} + ${V[v].pp}'.`, `‘${mk_}’ এর কারণে passive এ ‘${form} + ${V[v].pp}’ বসে।`);
};
const ING_V: [string, string][] = [["enjoy", "enjoys"], ["avoid", "avoids"], ["finish", "finishes"]]; const TO_V: [string, string][] = [["want", "wants"], ["decide", "decides"], ["hope", "hopes"], ["plan", "plans"], ["need", "needs"]];
const OBJ: [string, string][] = [["play", "football"], ["read", "novels"], ["cook", "dinner"], ["learn", "English"], ["swim", "in the river"], ["travel", "to new places"], ["write", "stories"], ["help", "other people"]];
const gerInf = (): G => {
  const ing = Math.random() < 0.5; const sg = Math.random() < 0.6; const sub = sg ? pick(["She", "He", "My brother", "Rina"]) : pick(["They", "We", "My friends"]);
  const [b, s3] = pick(ing ? ING_V : TO_V); const [v, o] = pick(OBJ); const f = V[v]; const verb = sg ? s3 : b;
  const right = ing ? f.ing : `to ${v}`; const cands = ing ? [`to ${v}`, v, f.past] : [f.ing, v, f.past];
  return mk(`${sub} ${verb} ___ ${o}.`, right, cands, "Gerunds and infinitives", `After '${b}' we use ${ing ? "the -ing form" : "'to' + the base verb"}.`, `‘${b}’ এর পরে ${ing ? "verb+ing" : "‘to’ + verb এর মূল রূপ"} বসে।`);
};
const COND1 = fromList([
  ["If it ___ tomorrow, we will stay at home.", "rains", ["will rain", "rained", "raining"], "Conditionals", "In a first conditional the 'if' part uses the present simple, not 'will'.", "প্রথম conditional এ ‘if’ অংশে present simple বসে, ‘will’ নয়।"],
  ["If you study hard, you ___ the exam.", "will pass", ["pass", "passed", "would pass"], "Conditionals", "In a first conditional the result part uses 'will + base verb'.", "প্রথম conditional এ ফলাফলের অংশে ‘will + verb’ বসে।"],
  ["If she ___ me, I will answer.", "calls", ["will call", "called", "calling"], "Conditionals", "In a first conditional the 'if' part uses the present simple.", "প্রথম conditional এ ‘if’ অংশে present simple বসে।"],
  ["We will go out if the weather ___ nice.", "is", ["will be", "was", "being"], "Conditionals", "After 'if' we use the present simple for a real future possibility.", "বাস্তব সম্ভাবনায় ‘if’ এর পরে present simple বসে।"],
  ["If I ___ time, I will help you.", "have", ["will have", "had", "having"], "Conditionals", "After 'if' we use the present simple, not 'will'.", "‘if’ এর পরে present simple বসে, ‘will’ নয়।"],
]);
const COND2 = fromList([
  ["If I ___ rich, I would travel the world.", "were", ["am", "will be", "would be"], "Conditionals", "In a second conditional we use the past form in the 'if' part for an unreal situation.", "দ্বিতীয় conditional এ অবাস্তব পরিস্থিতির জন্য ‘if’ অংশে past form বসে।"],
  ["If he ___ more, he would feel better.", "slept", ["sleeps", "will sleep", "would sleep"], "Conditionals", "The 'if' part of a second conditional uses the past simple.", "দ্বিতীয় conditional এর ‘if’ অংশে past simple বসে।"],
  ["She would help you if she ___ the answer.", "knew", ["knows", "will know", "would know"], "Conditionals", "The 'if' part of a second conditional uses the past simple.", "দ্বিতীয় conditional এর ‘if’ অংশে past simple বসে।"],
  ["If we lived near the sea, we ___ swim every day.", "would", ["will", "did", "are"], "Conditionals", "The result part of a second conditional uses 'would'.", "দ্বিতীয় conditional এর ফলাফলে ‘would’ বসে।"],
]);
const MODAL = fromList([
  ["You ___ wear a seat belt. It is the law.", "must", ["might", "can", "may"], "Modal verbs", "'must' shows a strong obligation.", "‘must’ দিয়ে কঠোর বাধ্যবাধকতা বোঝানো হয়।"],
  ["___ I borrow your pen, please?", "May", ["Does", "Am", "Are"], "Modal verbs", "'May I…?' is a polite way to ask permission.", "‘May I…?’ অনুমতি চাওয়ার ভদ্র উপায়।"],
  ["You look tired. You ___ get some rest.", "should", ["ought", "should to", "must to"], "Modal verbs", "'should' gives advice and is followed by the base verb without 'to'.", "‘should’ পরামর্শ দেয় এবং এর পরে ‘to’ ছাড়া verb বসে।"],
  ["She ___ speak three languages when she was five.", "could", ["can", "must", "should"], "Modal verbs", "'could' talks about an ability in the past.", "‘could’ অতীতের সামর্থ্য বোঝায়।"],
  ["It is cold. You ___ take a jacket.", "had better", ["had better to", "would better", "should better"], "Modal verbs", "'had better' gives strong advice and is followed by the base verb.", "‘had better’ জোরালো পরামর্শ দেয়; এর পরে verb এর মূল রূপ বসে।"],
]);
const REPORTED = fromList([
  ["She said, “I am tired.” → She said that she ___ tired.", "was", ["is", "am", "were"], "Reported speech", "In reported speech the tense moves one step back: 'am' becomes 'was'.", "Reported speech এ tense এক ধাপ পিছিয়ে যায়: ‘am’ হয় ‘was’।"],
  ["He said, “I like pizza.” → He said that he ___ pizza.", "liked", ["likes", "like", "was liking"], "Reported speech", "'like' moves one step back to 'liked'.", "‘like’ এক ধাপ পিছিয়ে ‘liked’ হয়।"],
  ["They said, “We will come.” → They said that they ___ come.", "would", ["will", "shall", "do"], "Reported speech", "'will' becomes 'would' in reported speech.", "Reported speech এ ‘will’ হয় ‘would’।"],
  ["She asked, “Where do you live?” → She asked me where I ___.", "lived", ["live", "do live", "did live"], "Reported speech", "Reported questions use normal word order and move the tense back.", "Reported প্রশ্নে স্বাভাবিক শব্দক্রম বসে এবং tense পিছিয়ে যায়।"],
  ["He said, “I have finished.” → He said that he ___ finished.", "had", ["has", "have", "was"], "Reported speech", "'have finished' becomes 'had finished'.", "‘have finished’ হয় ‘had finished’।"],
]);
const COL2 = fromList([
  ["He ___ a mistake in the exam.", "made", ["did", "took", "gave"], "Collocations", "We say 'make a mistake'.", "আমরা ‘make a mistake’ বলি।"],
  ["Please ___ attention to the teacher.", "pay", ["make", "do", "take"], "Collocations", "We say 'pay attention'.", "আমরা ‘pay attention’ বলি।"],
  ["I need to ___ a decision soon.", "make", ["do", "give", "put"], "Collocations", "We say 'make a decision'.", "আমরা ‘make a decision’ বলি।"],
  ["Can you ___ me a favour?", "do", ["make", "take", "give"], "Collocations", "We say 'do someone a favour'.", "আমরা ‘do someone a favour’ বলি।"],
  ["She ___ a cold last week.", "caught", ["took", "made", "held"], "Collocations", "We say 'catch a cold'.", "আমরা ‘catch a cold’ বলি।"],
]);

/* ---------------- Level 3: Upper-Intermediate ---------------- */
const PASTPERF = fromList([
  ["By the time we arrived, the film ___.", "had started", ["started", "has started", "starts"], "Past perfect", "The film started before we arrived, so we use the past perfect.", "আমরা পৌঁছানোর আগেই ফিল্ম শুরু হয়েছিল, তাই past perfect।"],
  ["She was upset because she ___ her keys.", "had lost", ["has lost", "loses", "was losing"], "Past perfect", "Losing the keys happened before she was upset, so we use the past perfect.", "চাবি হারানো আগে ঘটেছিল, তাই past perfect।"],
  ["When I got to the station, the train ___.", "had left", ["has left", "leaves", "was leaving"], "Past perfect", "The train left before I arrived, so we use the past perfect.", "আমি পৌঁছানোর আগেই ট্রেন ছেড়ে গিয়েছিল, তাই past perfect।"],
  ["He ___ never seen snow before he moved to Canada.", "had", ["has", "was", "did"], "Past perfect", "'had never seen' is the past perfect for an earlier experience.", "আগের অভিজ্ঞতা বোঝাতে ‘had never seen’ (past perfect) বসে।"],
  ["After they ___ dinner, they watched TV.", "had eaten", ["have eaten", "eat", "were eating"], "Past perfect", "Eating finished before watching TV, so we use the past perfect.", "খাওয়া আগে শেষ হয়েছিল, তাই past perfect।"],
]);
const MIXED = fromList([
  ["Should you need help, please ___ me.", "call", ["to call", "calling", "called"], "Inversion", "'Should you need…' means 'If you need…'; the main clause uses the base verb.", "‘Should you need’ মানে ‘If you need’; মূল অংশে verb এর মূল রূপ বসে।"],
  ["Not until he left ___ how much he missed her.", "did he realise", ["he realised", "he did realise", "realised he"], "Inversion", "After 'Not until' at the start, the auxiliary comes before the subject.", "‘Not until’ দিয়ে শুরু হলে auxiliary কর্তার আগে বসে।"],
  ["Rarely ___ such a beautiful sunset.", "have I seen", ["I have seen", "I saw", "seen I"], "Inversion", "After 'Rarely' at the start, the auxiliary comes before the subject.", "‘Rarely’ দিয়ে শুরু হলে auxiliary কর্তার আগে বসে।"],
  ["Only after the meeting ___ the full story.", "did we hear", ["we heard", "we did hear", "heard we"], "Inversion", "After 'Only after…' at the start, we use question word order.", "‘Only after…’ দিয়ে শুরু হলে প্রশ্নের মতো শব্দক্রম বসে।"],
  ["If I ___ harder last year, I would be at university now.", "had studied", ["studied", "have studied", "would study"], "Conditionals", "Mixed conditional: a past condition ('had studied') with a present result ('would be').", "মিশ্র conditional: অতীতের শর্তে ‘had studied’ এবং বর্তমানের ফলাফলে ‘would be’।"],
]);
const WISH = fromList([
  ["I wish I ___ taller.", "were", ["am", "will be", "would be"], "Wishes", "After 'wish' we use the past form for an unreal present.", "‘wish’ এর পরে বর্তমানের অবাস্তব ইচ্ছায় past form বসে।"],
  ["She wishes she ___ the answer.", "knew", ["knows", "will know", "would know"], "Wishes", "After 'wish' we use the past form for an unreal present.", "‘wish’ এর পরে বর্তমানের অবাস্তব ইচ্ছায় past form বসে।"],
  ["If only I ___ the bus yesterday!", "hadn't missed", ["didn't miss", "don't miss", "wouldn't miss"], "Wishes", "For a regret about the past we use 'had + past participle'.", "অতীতের আফসোস বোঝাতে ‘had + past participle’ বসে।"],
  ["I wish it ___ stop raining.", "would", ["will", "did", "does"], "Wishes", "'wish + would' shows we want something annoying to stop.", "বিরক্তিকর কিছু থামাতে চাইলে ‘wish + would’ বসে।"],
]);
const RELATIVE = fromList([
  ["The woman ___ lives next door is a doctor.", "who", ["which", "where", "whose"], "Relative clauses", "We use 'who' for people.", "মানুষের জন্য ‘who’ বসে।"],
  ["This is the book ___ I told you about.", "which", ["who", "where", "whose"], "Relative clauses", "We use 'which' for things.", "জিনিসের জন্য ‘which’ বসে।"],
  ["The city ___ I was born is very big.", "where", ["who", "which", "whose"], "Relative clauses", "We use 'where' for places.", "স্থানের জন্য ‘where’ বসে।"],
  ["The man ___ car was stolen called the police.", "whose", ["who", "which", "where"], "Relative clauses", "We use 'whose' to show that something belongs to someone.", "মালিকানা বোঝাতে ‘whose’ বসে।"],
  ["I remember the day ___ we first met.", "when", ["who", "which", "whose"], "Relative clauses", "We use 'when' for times.", "সময়ের জন্য ‘when’ বসে।"],
  ["The students ___ passed the test were happy.", "who", ["which", "where", "whose"], "Relative clauses", "We use 'who' for people.", "মানুষের জন্য ‘who’ বসে।"],
]);
const SVA = fromList([
  ["Each of the students ___ a book.", "has", ["have", "are having", "having"], "Subject-verb agreement", "'Each' is singular, so we use 'has'.", "‘Each’ একবচন, তাই ‘has’ বসে।"],
  ["The news ___ very surprising.", "was", ["were", "are", "have been"], "Subject-verb agreement", "'news' is uncountable and singular.", "‘news’ গণনাযোগ্য নয় ও একবচন।"],
  ["Neither the manager nor the workers ___ happy.", "were", ["was", "is", "has been"], "Subject-verb agreement", "With 'neither…nor' the verb agrees with the nearer subject, 'workers'.", "‘neither…nor’ এ নিকটতম কর্তা ‘workers’ অনুযায়ী verb বসে।"],
  ["Everyone in the class ___ passed.", "has", ["have", "are", "were"], "Subject-verb agreement", "'Everyone' is singular, so we use 'has'.", "‘Everyone’ একবচন, তাই ‘has’ বসে।"],
  ["Mathematics ___ my favourite subject.", "is", ["are", "were", "have been"], "Subject-verb agreement", "'Mathematics' looks plural but is singular.", "‘Mathematics’ দেখতে বহুবচন হলেও একবচন।"],
]);
const ARTHARD = fromList([
  ["She waited for ___ hour.", "an", ["a", "two", "many"], "Articles", "'hour' starts with a vowel sound (the 'h' is silent), so we use 'an'.", "‘hour’ এ ‘h’ উচ্চারিত হয় না, স্বরধ্বনি দিয়ে শুরু, তাই ‘an’।"],
  ["He studies at ___ university in Dhaka.", "a", ["an", "two", "many"], "Articles", "'university' starts with a 'y' sound, so we use 'a'.", "‘university’ ‘y’ ধ্বনি দিয়ে শুরু, তাই ‘a’।"],
  ["It was ___ honest mistake.", "an", ["a", "two", "many"], "Articles", "'honest' starts with a vowel sound, so we use 'an'.", "‘honest’ স্বরধ্বনি দিয়ে শুরু, তাই ‘an’।"],
  ["She is ___ European student.", "a", ["an", "two", "many"], "Articles", "'European' starts with a 'y' sound, so we use 'a'.", "‘European’ ‘y’ ধ্বনি দিয়ে শুরু, তাই ‘a’।"],
]);
const PREP_ADJ = ["good at", "interested in", "afraid of", "tired of", "keen on", "responsible for"];
const prepGer = (): G => {
  const pa = pick(PREP_ADJ); const [v, o] = pick([["write", "stories"], ["learn", "new languages"], ["speak", "in public"], ["solve", "problems"], ["cook", "dinner"], ["repair", "bikes"]]); const f = V[v];
  return mk(`${pick(["She", "He", "My sister", "Rina"])} is ${pa} ___ ${o}.`, f.ing, [v, `to ${v}`, f.past], "Gerunds and infinitives", `After the preposition '${pa.split(" ")[1]}' we use the -ing form.`, `‘${pa.split(" ")[1]}’ প্রিপজিশনের পরে verb+ing বসে।`);
};
const COL3 = fromList([
  ["We need to ___ a solution to this problem.", "find", ["do", "give", "bring"], "Collocations", "We say 'find a solution'.", "আমরা ‘find a solution’ বলি।"],
  ["The company decided to ___ a risk.", "take", ["make", "do", "give"], "Collocations", "We say 'take a risk'.", "আমরা ‘take a risk’ বলি।"],
  ["She ___ a promise and kept it.", "made", ["did", "took", "held"], "Collocations", "We say 'make a promise'.", "আমরা ‘make a promise’ বলি।"],
  ["Please ___ a look at this report.", "take", ["make", "do", "give"], "Collocations", "We say 'take a look'.", "আমরা ‘take a look’ বলি।"],
]);

/* ---------------- Level 4: Advanced ---------------- */
const INVERT = fromList([
  ["No sooner ___ the door than the phone rang.", "had she opened", ["she had opened", "did she open", "she opened"], "Inversion", "After 'No sooner' at the start we use 'had + subject + past participle'.", "‘No sooner’ দিয়ে শুরু হলে ‘had + subject + past participle’ বসে।"],
  ["Little ___ that she was being watched.", "did she know", ["she knew", "she did know", "knew she"], "Inversion", "After 'Little' at the start, the auxiliary comes before the subject.", "‘Little’ দিয়ে শুরু হলে auxiliary কর্তার আগে বসে।"],
  ["Never before ___ so excited.", "have I felt", ["I have felt", "I felt", "felt I"], "Inversion", "After 'Never before' at the start, the auxiliary comes before the subject.", "‘Never before’ দিয়ে শুরু হলে auxiliary কর্তার আগে বসে।"],
  ["Under no circumstances ___ the door.", "should you open", ["you should open", "you open", "open you"], "Inversion", "After 'Under no circumstances' at the start we use question word order.", "‘Under no circumstances’ দিয়ে শুরু হলে প্রশ্নের মতো শব্দক্রম বসে।"],
  ["Hardly had we left ___ it started to rain.", "when", ["than", "as soon", "before then"], "Inversion", "'Hardly … when' links two events that happened one right after the other.", "‘Hardly … when’ পরপর ঘটা দুটি ঘটনাকে যুক্ত করে।"],
]);
const CLEFT = fromList([
  ["It was Rina ___ won the first prize.", "who", ["which", "whom", "whose"], "Emphasis", "In 'It was … who …' we emphasise the person who did the action.", "‘It was … who …’ কাঠামোতে কাজটি যে করেছে তাকে জোর দেওয়া হয়।"],
  ["It is honesty ___ matters most.", "that", ["who", "whom", "what"], "Emphasis", "In 'It is … that …' we emphasise a thing.", "‘It is … that …’ কাঠামোতে কোনো জিনিসকে জোর দেওয়া হয়।"],
  ["What I need ___ a long holiday.", "is", ["are", "have", "do"], "Emphasis", "In 'What I need is …' the verb 'is' links the clause to the noun.", "‘What I need is …’ কাঠামোতে ‘is’ বসে।"],
  ["All she wanted ___ to sleep.", "was", ["were", "does", "have"], "Emphasis", "'All she wanted' is singular and in the past, so we use 'was'.", "‘All she wanted’ একবচন ও অতীত, তাই ‘was’ বসে।"],
]);
const PARTIC = fromList([
  ["___ my homework, I went out to play.", "Having finished", ["Having finish", "To finished", "Be finished"], "Participle clauses", "'Having + past participle' shows an action completed before the main action.", "মূল কাজের আগে শেষ হওয়া কাজ বোঝাতে ‘Having + past participle’ বসে।"],
  ["___ tired, he went to bed early.", "Feeling", ["Felt", "To feel", "Feel"], "Participle clauses", "'Feeling tired' gives the reason with an -ing participle.", "কারণ বোঝাতে -ing participle ‘Feeling’ বসে।"],
  ["The man ___ next to me was very friendly.", "sitting", ["sat", "sits", "sit"], "Participle clauses", "'sitting' is a participle that describes the man.", "‘sitting’ participle হিসেবে লোকটিকে বর্ণনা করে।"],
  ["___ the door, she walked in.", "Opening", ["Opened", "To open", "Open"], "Participle clauses", "'Opening' is an -ing participle for an action done by the same person.", "একই ব্যক্তির কাজ বোঝাতে -ing participle ‘Opening’ বসে।"],
]);
const ADVCOND = fromList([
  ["If it ___ for your help, I would have failed.", "hadn't been", ["wasn't", "weren't", "hasn't been"], "Conditionals", "'If it hadn't been for…' is a third conditional meaning 'without…'.", "‘If it hadn't been for…’ মানে ‘…না থাকলে’ (তৃতীয় conditional)।"],
  ["Supposing you ___ the lottery, what would you do?", "won", ["win", "will win", "had win"], "Conditionals", "'Supposing' works like 'if' in an imaginary situation: past simple.", "কাল্পনিক পরিস্থিতিতে ‘Supposing’ ‘if’ এর মতো কাজ করে: past simple।"],
  ["I will lend you the money provided that you ___ it back soon.", "pay", ["will pay", "paid", "paying"], "Conditionals", "After 'provided that' we use the present simple for the future.", "‘provided that’ এর পরে ভবিষ্যতের জন্য present simple বসে।"],
  ["Unless you ___ hard, you will not pass.", "work", ["will work", "don't work", "worked"], "Conditionals", "'Unless' already means 'if not', so the verb is positive.", "‘Unless’ মানেই ‘if not’, তাই verb ইতিবাচক থাকে।"],
  ["Were I you, I ___ apologise at once.", "would", ["will", "did", "had"], "Conditionals", "'Were I you' means 'If I were you'; the result uses 'would'.", "‘Were I you’ মানে ‘If I were you’; ফলাফলে ‘would’ বসে।"],
]);
const FUTPERF = fromList([
  ["By the time you arrive, I ___ dinner.", "will have cooked", ["will cook", "cook", "am cooking"], "Future perfect", "The cooking will be complete before a future time: future perfect.", "ভবিষ্যতের সময়ের আগেই রান্না শেষ হবে: future perfect।"],
  ["This time tomorrow, we ___ on the beach.", "will be lying", ["will lie", "lie", "have lain"], "Future perfect", "An action in progress at a future time uses the future continuous.", "ভবিষ্যতের কোনো সময়ে চলমান কাজে future continuous বসে।"],
  ["By 2030 she ___ her degree.", "will have completed", ["will complete", "completes", "has completed"], "Future perfect", "An action finished before a future time uses the future perfect.", "ভবিষ্যতের সময়ের আগে শেষ হওয়া কাজে future perfect বসে।"],
]);
const FORMAL = fromList([
  ["The doctor insisted that he ___ more rest.", "get", ["gets", "got", "getting"], "Subjunctive", "After 'insist that' we use the base form of the verb.", "‘insist that’ এর পরে verb এর মূল রূপ বসে।"],
  ["It is vital that every student ___ on time.", "arrive", ["arrives", "arrived", "arriving"], "Subjunctive", "After 'vital that' we use the base form of the verb.", "‘vital that’ এর পরে verb এর মূল রূপ বসে।"],
  ["I suggest that she ___ a lawyer.", "consult", ["consults", "consulted", "consulting"], "Subjunctive", "After 'suggest that' we use the base form of the verb.", "‘suggest that’ এর পরে verb এর মূল রূপ বসে।"],
]);
const CONNECT = fromList([
  ["___ the heavy rain, the match went ahead.", "Despite", ["Although", "However", "Because"], "Connectors", "'Despite' is followed by a noun phrase.", "‘Despite’ এর পরে noun phrase বসে।"],
  ["___ it was raining, we went for a walk.", "Although", ["Despite", "In spite", "However"], "Connectors", "'Although' is followed by a full clause.", "‘Although’ এর পরে পূর্ণ বাক্যাংশ বসে।"],
  ["He worked hard; ___, he failed the exam.", "however", ["although", "despite", "because"], "Connectors", "'however' links two sentences and shows contrast.", "‘however’ দুটি বাক্য যুক্ত করে এবং বৈপরীত্য বোঝায়।"],
  ["She stayed at home ___ she felt ill.", "because", ["despite", "however", "in spite"], "Connectors", "'because' introduces a reason.", "‘because’ কারণ বোঝায়।"],
  ["___ the fact that he was tired, he kept working.", "In spite of", ["Although", "However", "Because"], "Connectors", "'In spite of the fact that…' shows contrast.", "‘In spite of the fact that…’ বৈপরীত্য বোঝায়।"],
]);

const LEVEL_GENS: (() => G)[][] = [
  [toBe, toBe, article, plural, presentBase, doQ, haveHas, possessive],
  [thirdPerson, pastSimple, presentCont, timePrep, comparative, thereIs, COL1, haveHas],
  [presentPerfect, passive, gerInf, COND1, COND2, MODAL, REPORTED, reportedProg, COL2],
  [PASTPERF, pastPerfProg, MIXED, WISH, RELATIVE, SVA, prepGer, passive, ARTHARD, reportedProg, COL3],
  [INVERT, CLEFT, PARTIC, ADVCOND, FORMAL, CONNECT, RELATIVE, SVA, futurePerfProg, pastPerfProg, gerInfAdv, passive, reportedProg, FUTPERF],
];
export const genGrammar = (levelIdx: number): G => pick(LEVEL_GENS[Math.min(levelIdx, LEVEL_GENS.length - 1)])();
export const GENERATOR_TOPICS = ["Verb to be", "Articles", "Plurals", "Present simple", "Questions", "Past simple", "Present continuous", "Prepositions of time", "Comparatives", "There is / are", "Collocations", "Present perfect", "Passive voice", "Gerunds and infinitives", "Conditionals", "Modal verbs", "Reported speech", "Past perfect", "Inversion", "Wishes", "Relative clauses", "Subject-verb agreement", "Emphasis", "Participle clauses", "Future perfect", "Subjunctive", "Connectors", "Possessives"];
void base; void shuf;
