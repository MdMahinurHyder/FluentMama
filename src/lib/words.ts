export type Word = { w: string; pos: string; lv: number; en: string; bn: string; ex: string };
// lv: 1 = easy ... 5 = very hard. Bangla meanings and examples are built in, so the list works offline.
const RAW: [string, string, number, string, string, string][] = [
  ["book", "noun", 1, "a set of printed pages", "বই", "I read a book every week."],
  ["water", "noun", 1, "the clear liquid we drink", "পানি", "Please drink more water."],
  ["happy", "adjective", 1, "feeling joy", "খুশি", "She is happy today."],
  ["eat", "verb", 1, "to put food in the mouth", "খাওয়া", "We eat rice for lunch."],
  ["big", "adjective", 1, "large in size", "বড়", "They live in a big house."],
  ["friend", "noun", 1, "a person you like and know well", "বন্ধু", "He is my best friend."],
  ["go", "verb", 1, "to move from one place to another", "যাওয়া", "I go to school by bus."],
  ["fast", "adjective", 1, "moving quickly", "দ্রুত", "The train is very fast."],
  ["school", "noun", 1, "a place where children learn", "স্কুল", "My sister goes to school."],
  ["family", "noun", 1, "parents, children and relatives", "পরিবার", "My family is very kind."],
  ["morning", "noun", 1, "the early part of the day", "সকাল", "I wake up early in the morning."],
  ["slowly", "adverb", 1, "at a low speed", "ধীরে", "Please speak slowly."],
  ["small", "adjective", 1, "little in size", "ছোট", "It is a small shop."],
  ["buy", "verb", 1, "to get something by paying money", "কেনা", "I want to buy a pen."],
  ["help", "verb", 1, "to make something easier for someone", "সাহায্য করা", "Can you help me?"],
  ["journey", "noun", 2, "a long trip from one place to another", "ভ্রমণ", "The journey to Dhaka takes five hours."],
  ["borrow", "verb", 2, "to take something and give it back later", "ধার নেওয়া", "May I borrow your pen?"],
  ["careful", "adjective", 2, "paying attention to avoid mistakes", "সতর্ক", "Be careful on the road."],
  ["improve", "verb", 2, "to become better", "উন্নতি করা", "I want to improve my English."],
  ["difficult", "adjective", 2, "not easy", "কঠিন", "This question is difficult."],
  ["weather", "noun", 2, "the condition of the air outside", "আবহাওয়া", "The weather is lovely today."],
  ["decide", "verb", 2, "to choose after thinking", "সিদ্ধান্ত নেওয়া", "She decided to study abroad."],
  ["usually", "adverb", 2, "in most cases", "সাধারণত", "I usually walk to work."],
  ["invite", "verb", 2, "to ask someone to come to an event", "আমন্ত্রণ জানানো", "They invited us to dinner."],
  ["message", "noun", 2, "written or spoken information sent to someone", "বার্তা", "I sent you a message."],
  ["healthy", "adjective", 2, "good for the body", "স্বাস্থ্যকর", "Fruit is a healthy snack."],
  ["manage", "verb", 2, "to handle or be in charge of", "সামলানো", "She manages a small team."],
  ["neighbour", "noun", 2, "a person who lives near you", "প্রতিবেশী", "Our neighbour is very friendly."],
  ["expensive", "adjective", 2, "costing a lot of money", "দামি", "That phone is too expensive."],
  ["arrive", "verb", 2, "to reach a place", "পৌঁছানো", "The bus arrives at nine."],
  ["opportunity", "noun", 3, "a chance to do something good", "সুযোগ", "This job is a great opportunity."],
  ["experience", "noun", 3, "knowledge gained from doing something", "অভিজ্ঞতা", "She has ten years of experience."],
  ["confident", "adjective", 3, "sure of yourself", "আত্মবিশ্বাসী", "He felt confident before the interview."],
  ["achieve", "verb", 3, "to succeed in reaching a goal", "অর্জন করা", "You can achieve your dreams."],
  ["environment", "noun", 3, "the natural world around us", "পরিবেশ", "We must protect the environment."],
  ["particularly", "adverb", 3, "especially", "বিশেষভাবে", "I like music, particularly jazz."],
  ["responsible", "adjective", 3, "having a duty; trustworthy", "দায়িত্বশীল", "He is responsible for the project."],
  ["suggest", "verb", 3, "to offer an idea", "পরামর্শ দেওয়া", "I suggest we leave early."],
  ["communicate", "verb", 3, "to share information with others", "যোগাযোগ করা", "We communicate by email."],
  ["independent", "adjective", 3, "not depending on others", "স্বনির্ভর", "She is a very independent student."],
  ["reduce", "verb", 3, "to make smaller", "কমানো", "We should reduce plastic waste."],
  ["available", "adjective", 3, "free to use or to meet", "উপলব্ধ", "Is this seat available?"],
  ["increase", "verb", 3, "to become larger", "বৃদ্ধি পাওয়া", "Prices increase every year."],
  ["generally", "adverb", 3, "in most cases", "সাধারণভাবে", "Generally, buses are on time."],
  ["require", "verb", 3, "to need", "প্রয়োজন হওয়া", "This course requires hard work."],
  ["reluctant", "adjective", 4, "unwilling to do something", "অনিচ্ছুক", "He was reluctant to speak in public."],
  ["significant", "adjective", 4, "important or large enough to notice", "উল্লেখযোগ্য", "There was a significant change in the results."],
  ["consequence", "noun", 4, "a result of an action", "পরিণতি", "Every action has a consequence."],
  ["collaborate", "verb", 4, "to work together", "সহযোগিতা করা", "Students collaborate on projects."],
  ["deliberately", "adverb", 4, "on purpose", "ইচ্ছাকৃতভাবে", "He deliberately ignored the rule."],
  ["inevitable", "adjective", 4, "certain to happen", "অবশ্যম্ভাবী", "Change is inevitable."],
  ["comprehensive", "adjective", 4, "complete and covering everything", "বিস্তৃত", "We need a comprehensive plan."],
  ["sustain", "verb", 4, "to keep something going over time", "টিকিয়ে রাখা", "It is hard to sustain this pace."],
  ["perspective", "noun", 4, "a way of thinking about something", "দৃষ্টিভঙ্গি", "Try to see it from my perspective."],
  ["fluctuate", "verb", 4, "to change up and down", "ওঠানামা করা", "Prices fluctuate during the year."],
  ["ambiguous", "adjective", 4, "having more than one possible meaning", "দ্ব্যর্থক", "The instructions were ambiguous."],
  ["approximately", "adverb", 4, "about", "প্রায়", "It costs approximately fifty taka."],
  ["obligation", "noun", 4, "something you must do; a duty", "বাধ্যবাধকতা", "He has an obligation to help."],
  ["eliminate", "verb", 4, "to remove completely", "দূর করা", "We must eliminate waste."],
  ["adequate", "adjective", 4, "enough for a need", "পর্যাপ্ত", "The room is adequate for two people."],
  ["ubiquitous", "adjective", 5, "found everywhere", "সর্বব্যাপী", "Smartphones are ubiquitous today."],
  ["meticulous", "adjective", 5, "very careful about small details", "সূক্ষ্মদর্শী", "She is meticulous about her work."],
  ["ephemeral", "adjective", 5, "lasting a very short time", "ক্ষণস্থায়ী", "Fame can be ephemeral."],
  ["ostensibly", "adverb", 5, "apparently, but perhaps not truly", "বাহ্যত", "He left, ostensibly to make a call."],
  ["mitigate", "verb", 5, "to make something less severe", "প্রশমিত করা", "Trees help mitigate pollution."],
  ["juxtapose", "verb", 5, "to place side by side to compare", "পাশাপাশি রেখে তুলনা করা", "The film juxtaposes wealth and poverty."],
  ["pragmatic", "adjective", 5, "practical rather than idealistic", "বাস্তববাদী", "We need a pragmatic solution."],
  ["exacerbate", "verb", 5, "to make a problem worse", "আরও খারাপ করা", "Stress can exacerbate illness."],
  ["resilience", "noun", 5, "the ability to recover quickly", "মানসিক দৃঢ়তা", "Her resilience impressed everyone."],
  ["nuance", "noun", 5, "a very small difference in meaning", "সূক্ষ্ম পার্থক্য", "Learn the nuance between these two words."],
  ["scrutinize", "verb", 5, "to examine very carefully", "খুঁটিয়ে দেখা", "Auditors scrutinize every report."],
  ["profound", "adjective", 5, "very deep or strong", "গভীর", "The book had a profound effect on me."],
  ["inherent", "adjective", 5, "existing as a natural part of something", "সহজাত", "Risk is inherent in business."],
  ["ambivalent", "adjective", 5, "having mixed feelings", "দ্বিধাগ্রস্ত", "I feel ambivalent about moving abroad."],
  ["substantiate", "verb", 5, "to support with evidence", "প্রমাণ দিয়ে সমর্থন করা", "Can you substantiate your claim?"],
];
export const WORDS: Word[] = RAW.map(([w, pos, lv, en, bn, ex]) => ({ w, pos, lv, en, bn, ex }));

export const searchLocal = (q: string): Word[] => {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const hit = (x: Word) => x.w.startsWith(s) ? 0 : x.w.includes(s) ? 1 : x.bn.includes(s) || x.en.includes(s) ? 2 : 9;
  return WORDS.filter((x) => hit(x) < 9).sort((a, b) => hit(a) - hit(b));
};

const shuf = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
// Random mix of easy, medium and hard words
export const randomMixed = (count = 6): Word[] => {
  const easy = shuf(WORDS.filter((x) => x.lv <= 2)), mid = shuf(WORDS.filter((x) => x.lv === 3)), hard = shuf(WORDS.filter((x) => x.lv >= 4));
  const per = Math.ceil(count / 3);
  return shuf([...easy.slice(0, per), ...mid.slice(0, per), ...hard.slice(0, per)]).slice(0, count);
};

export type Online = { word: string; phonetic?: string; meanings: { pos: string; defs: { def: string; ex?: string }[] }[] };
// Free dictionary API for words that are not in the built-in list (English definitions only)
export async function lookupOnline(q: string): Promise<Online | null> {
  try {
    const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q.trim().toLowerCase())}`);
    if (!r.ok) return null;
    const j = await r.json();
    const e = j[0];
    return {
      word: e.word, phonetic: e.phonetic,
      meanings: (e.meanings ?? []).map((m: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }) => ({
        pos: m.partOfSpeech, defs: m.definitions.slice(0, 3).map((d) => ({ def: d.definition, ex: d.example })),
      })),
    };
  } catch { return null; }
}
