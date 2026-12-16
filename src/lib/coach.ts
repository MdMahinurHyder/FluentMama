export type Mode = "ask" | "roleplay" | "speak";
export type Correction = { wrong: string; right: string; topic: string; why: string; whyBn: string };
export type Checker = "ai" | "languagetool" | "rules";
export type Check = { corrected: string; corrections: Correction[]; checker: Checker };
export type AiError = { status: number; message: string };
export type CoachReply = { reply: string; replyBn: string; corrections: Correction[]; corrected: string; checker: Checker; source: "ai" | "offline"; aiError?: AiError };

const IRREG: Record<string, string> = { go: "goes", do: "does", have: "has" };
const third = (v: string) => IRREG[v] ?? (/[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : /(s|sh|ch|x|z)$/.test(v) ? v + "es" : v + "s");
const BASE: Record<string, string> = { goes: "go", does: "do", has: "have" };
const base = (v: string) => BASE[v] ?? (v.endsWith("ies") ? v.slice(0, -3) + "y" : /(s|sh|ch|x|z)es$/.test(v) ? v.slice(0, -2) : v.slice(0, -1));
const PAST: Record<string, string> = { go: "went", eat: "ate", see: "saw", buy: "bought", come: "came" };

type Rule = { re: RegExp; fix: (m: RegExpMatchArray) => string; topic: string; why: string; whyBn: string };
// Last-resort rules, used only when there is no AI and LanguageTool is unreachable.
const RULES: Rule[] = [
  { re: /(^|[\s"(])i(?=[\s.,!?']|$)/g, fix: (m) => m[1] + "I", topic: "Capitalization", why: "The word 'I' is always written with a capital letter.", whyBn: "‘I’ সবসময় বড় হাতের অক্ষরে লিখতে হয়।" },
  { re: /\bI am agree\b/i, fix: () => "I agree", topic: "Verbs", why: "'agree' is already a verb, so we do not add 'am'.", whyBn: "‘agree’ নিজেই একটি verb, তাই এর আগে ‘am’ বসে না।" },
  { re: /\bI (likes|wants|plays|goes|has|does|eats|loves|needs|knows|thinks|lives|works|studies)\b/i, fix: (m) => `I ${base(m[1].toLowerCase())}`, topic: "Present simple", why: "'I' takes the base verb without -s.", whyBn: "‘I’ এর সাথে -s ছাড়া verb এর মূল রূপ বসে।" },
  { re: /\b(he|she|it) (don't|do not)\b/i, fix: (m) => `${m[1]} doesn't`, topic: "Present simple", why: "With he, she and it we use 'doesn't', not 'don't'.", whyBn: "he, she, it এর সাথে ‘doesn’t’ বসে, ‘don’t’ নয়।" },
  { re: /\b(he|she|it) (go|do|have|like|want|play|eat|live|work|study|speak)\b/i, fix: (m) => `${m[1]} ${third(m[2].toLowerCase())}`, topic: "Present simple", why: "With he, she and it the verb takes -s or -es.", whyBn: "he, she, it এর সাথে verb এ -s বা -es যোগ হয়।" },
  { re: /\bI (is|are)\b/i, fix: () => "I am", topic: "Verb to be", why: "'I' always takes 'am'.", whyBn: "‘I’ এর সাথে সবসময় ‘am’ বসে।" },
  { re: /\bmore better\b/i, fix: () => "better", topic: "Comparatives", why: "'better' is already a comparative, so we do not add 'more'.", whyBn: "‘better’ নিজেই তুলনাবাচক রূপ, তাই ‘more’ লাগে না।" },
  { re: /\bdiscuss about\b/i, fix: () => "discuss", topic: "Verbs", why: "'discuss' does not need 'about'.", whyBn: "‘discuss’ এর পরে ‘about’ লাগে না।" },
  { re: /\binformations\b/i, fix: () => "information", topic: "Plurals", why: "'information' is uncountable, so it has no plural form.", whyBn: "‘information’ গণনা করা যায় না, তাই এর বহুবচন হয় না।" },
  { re: /\bI have (\d+) years? old\b/i, fix: (m) => `I am ${m[1]} years old`, topic: "Verb to be", why: "We use 'am' (not 'have') to talk about age.", whyBn: "বয়স বোঝাতে ‘have’ নয়, ‘am’ বসে।" },
  { re: /\byesterday,? I (go|eat|see|buy|come)\b/i, fix: (m) => `yesterday I ${PAST[m[1].toLowerCase()]}`, topic: "Past simple", why: "'yesterday' needs the past form of the verb.", whyBn: "‘yesterday’ এর সাথে verb এর past form বসে।" },
];

export function ruleCheck(text: string): Check {
  let corrected = text; const corrections: Correction[] = [];
  for (const r of RULES) {
    const m = [...corrected.matchAll(new RegExp(r.re.source, r.re.flags.replace("g", "")))][0];
    if (!m || corrections.length >= 5) continue;
    const right = r.fix(m as RegExpMatchArray);
    corrections.push({ wrong: m[0].trim(), right: right.trim(), topic: r.topic, why: r.why, whyBn: r.whyBn });
    corrected = corrected.replace(m[0], right);
  }
  return { corrected, corrections, checker: "rules" };
}

const FOLLOW: Record<string, [string, string][]> = {
  ask: [["What else would you like to know about English?", "ইংরেজি নিয়ে আর কী জানতে চান?"], ["Can you write another sentence for me?", "আমার জন্য আরেকটি বাক্য লিখবেন?"]],
  interview: [["Tell me about yourself.", "আপনার নিজের সম্পর্কে বলুন।"], ["Why do you want this job?", "আপনি এই চাকরিটি কেন চান?"], ["What is your biggest strength?", "আপনার সবচেয়ে বড় শক্তি কী?"]],
  shopping: [["What size do you need?", "আপনার কোন সাইজ লাগবে?"], ["Would you like to try it on?", "আপনি কি এটি পরে দেখতে চান?"], ["How would you like to pay?", "আপনি কীভাবে টাকা দিতে চান?"]],
  presentation: [["What is the main point of your talk?", "আপনার আলোচনার মূল কথা কী?"], ["Can you give me one example?", "একটি উদাহরণ দিতে পারবেন?"], ["Who is your audience?", "আপনার শ্রোতারা কারা?"]],
  speak: [["Tell me about your day.", "আপনার দিনের কথা বলুন।"], ["What do you like to do on weekends?", "ছুটির দিনে আপনি কী করতে ভালোবাসেন?"]],
};

// Conversation reply without an AI. Corrections are shown separately by the checker.
export function offlineReply(check: Check, mode: Mode, scenario: string | undefined, hobby: string | undefined, turn: number, text: string): Pick<CoachReply, "reply" | "replyBn"> {
  const key = mode === "roleplay" ? scenario ?? "interview" : mode;
  const list = [...(FOLLOW[key] ?? FOLLOW.ask)];
  if (mode === "speak" && hobby) list.push([`Why do you enjoy ${hobby.toLowerCase()}?`, `আপনি ${hobby} কেন পছন্দ করেন?`]);
  const [fe, fb] = list[turn % list.length];

  // Simple small talk, so even the offline coach answers the most common things.
  const nm = text.match(/\bmy name is ([A-Za-z]+)/i);
  const talk: [boolean, string, string][] = [
    [!!nm, `Nice to meet you, ${nm?.[1] ?? ""}! `, `আপনার সাথে দেখা হয়ে ভালো লাগলো, ${nm?.[1] ?? ""}! `],
    [/\bhow are you\b|\bhow do you do\b/i.test(text), "I am doing well, thank you! ", "আমি ভালো আছি, ধন্যবাদ! "],
    [/\bwhat('s| is) your name\b/i.test(text), "My name is Mama. I am your English coach. ", "আমার নাম মামা। আমি আপনার ইংরেজি কোচ। "],
    [/\bthank(s| you)\b/i.test(text), "You are welcome! ", "আপনাকেও ধন্যবাদ! "],
    [/\bweather\b/i.test(text), "I cannot see the weather, but I hope it is nice where you are! ", "আমি আবহাওয়া দেখতে পারি না, তবে আশা করি আপনার ওখানে ভালো! "],
  ];
  const hit = talk.find((x) => x[0]);
  if (hit) {
    const extra = check.corrections.length ? { e: "I also found something to fix. See the corrections below. ", b: "আমি ঠিক করার মতো কিছু পেয়েছি। নিচের সংশোধনগুলো দেখুন। " } : { e: "", b: "" };
    return { reply: hit[1] + extra.e + fe, replyBn: hit[2] + extra.b + fb };
  }
  if (mode === "ask" && /\?|\bwhat\b|\bwhy\b|\bhow\b|meaning/i.test(text) && !check.corrections.length)
    return { reply: "I am in offline practice mode, so I can only check your sentences right now. Write a sentence and I will check it. " + fe, replyBn: "আমি এখন অফলাইন অনুশীলন মোডে আছি, তাই শুধু আপনার বাক্য যাচাই করতে পারি। একটি বাক্য লিখুন, আমি যাচাই করে দেব। " + fb };
  if (check.corrections.length) return { reply: `Good try! I found ${check.corrections.length} thing${check.corrections.length > 1 ? "s" : ""} to fix. See the corrections below. ${fe}`, replyBn: `ভালো চেষ্টা! ঠিক করার মতো ${check.corrections.length}টি জিনিস পেয়েছি। নিচে সংশোধনগুলো দেখুন। ${fb}` };
  return { reply: `Nice sentence! ${fe}`, replyBn: `চমৎকার বাক্য! ${fb}` };
}

// Used by the page if the server cannot be reached at all.
export function offlineCoach(text: string, mode: Mode, scenario: string | undefined, hobby: string | undefined, turn: number): CoachReply {
  const check = /[\u0980-\u09FF]/.test(text) ? { corrected: text, corrections: [], checker: "rules" as const } : ruleCheck(text);
  return { ...offlineReply(check, mode, scenario, hobby, turn, text), corrections: check.corrections, corrected: check.corrected, checker: check.checker, source: "offline" };
}
