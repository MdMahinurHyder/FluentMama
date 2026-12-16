export type Bi = [string, string];
export type G = { q: string; opts: string[]; a: number; topic: string; why: Bi };
type Row = [string, string[], number, string, string, string];
const mk = (rows: Row[]): G[] => rows.map(([q, opts, a, topic, e, b]) => ({ q, opts, a, topic, why: [e, b] }));

// 8 grammar questions per level. Each level is harder than the one before.
export const GRAMMAR: G[][] = [
  mk([
    ["I ___ a student.", ["am", "is", "are", "be"], 0, "Verb to be", "'I' always takes 'am'.", "‘I’ এর সাথে সবসময় ‘am’ বসে।"],
    ["This is my sister. ___ name is Rima.", ["Her", "She", "Him", "His"], 0, "Possessives", "'Her' shows that the name belongs to her; 'She' is a subject.", "‘Her’ মালিকানা বোঝায়; ‘She’ কর্তা হিসেবে বসে।"],
    ["We ___ at home now.", ["is", "am", "are", "be"], 2, "Verb to be", "'We' takes 'are'.", "‘We’ এর সাথে ‘are’ বসে।"],
    ["He has two ___.", ["dog", "dogs", "doges", "a dog"], 1, "Plurals", "After 'two' we use a plural noun.", "‘two’ এর পরে বহুবচন বিশেষ্য বসে।"],
    ["___ you like tea?", ["Do", "Does", "Is", "Are"], 0, "Questions", "Questions with 'you' start with 'Do'.", "‘you’ এর সাথে প্রশ্ন ‘Do’ দিয়ে শুরু হয়।"],
    ["She ___ not here.", ["do", "is", "are", "am"], 1, "Verb to be", "'She' takes 'is'.", "‘She’ এর সাথে ‘is’ বসে।"],
    ["I ___ rice every day.", ["eat", "eats", "eating", "ate"], 0, "Present simple", "'I' takes the base verb 'eat'.", "‘I’ এর সাথে verb এর মূল রূপ ‘eat’ বসে।"],
    ["There is ___ egg in the bowl.", ["a", "an", "two", "many"], 1, "Articles", "'egg' starts with a vowel sound, so we use 'an'.", "‘egg’ স্বরধ্বনি দিয়ে শুরু, তাই ‘an’ বসে।"],
  ]),
  mk([
    ["She ___ to school every day.", ["go", "goes", "going", "gone"], 1, "Present simple", "'She' is third person singular, so the verb takes -es: 'goes'.", "‘She’ তৃতীয় পুরুষ একবচন, তাই verb এ -es যোগ হয়: ‘goes’।"],
    ["They ___ football yesterday.", ["play", "plays", "played", "playing"], 2, "Past simple", "'yesterday' shows the action is finished: 'played'.", "‘yesterday’ অতীত বোঝায়, তাই ‘played’ বসে।"],
    ["I have ___ apple.", ["a", "an", "the", "two"], 1, "Articles", "'apple' starts with a vowel sound, so we use 'an'.", "‘apple’ স্বরধ্বনি দিয়ে শুরু, তাই ‘an’ বসে।"],
    ["He is good ___ English.", ["in", "at", "on", "of"], 1, "Prepositions", "We say 'good at' a subject.", "কোনো বিষয়ে দক্ষতা বোঝাতে ‘good at’ বলা হয়।"],
    ["There ___ three books on the table.", ["is", "are", "am", "be"], 1, "Verb to be", "'books' is plural, so we use 'are'.", "‘books’ বহুবচন, তাই ‘are’ বসে।"],
    ["My brother ___ cricket every evening.", ["play", "plays", "playing", "played"], 1, "Present simple", "'My brother' is third person singular, so the verb takes -s.", "‘My brother’ তৃতীয় পুরুষ একবচন, তাই verb এ -s যোগ হয়।"],
    ["I ___ my homework yesterday.", ["finish", "finished", "finishing", "finishes"], 1, "Past simple", "'yesterday' shows the past, so we use 'finished'.", "‘yesterday’ অতীত বোঝায়, তাই ‘finished’ বসে।"],
    ["She is taller ___ her sister.", ["than", "then", "that", "as"], 0, "Comparatives", "We use 'than' to compare two things.", "দুটি জিনিসের তুলনায় ‘than’ ব্যবহার হয়।"],
  ]),
  mk([
    ["If I ___ earlier, I would have caught the bus.", ["leave", "left", "had left", "have left"], 2, "Conditionals", "Third conditional: 'if + had + past participle', then 'would have'.", "তৃতীয় conditional: ‘if + had + past participle’ এর পরে ‘would have’।"],
    ["She has lived here ___ 2019.", ["for", "since", "from", "during"], 1, "Prepositions of time", "'since' goes with a starting point; 'for' goes with a length of time.", "শুরুর সময় বোঝাতে ‘since’, সময়ের পরিমাণ বোঝাতে ‘for’ বসে।"],
    ["I wish I ___ more time.", ["have", "had", "has", "will have"], 1, "Wishes", "After 'wish' we use the past form for an unreal present.", "‘wish’ এর পরে বর্তমানের অবাস্তব ইচ্ছা বোঝাতে past form বসে।"],
    ["The report ___ by the team last week.", ["was written", "wrote", "is writing", "has write"], 0, "Passive voice", "The report receives the action, so we use the passive: 'was written'.", "প্রতিবেদনটি কাজের ফল ভোগ করে, তাই passive: ‘was written’।"],
    ["He asked me where I ___.", ["live", "lived", "am living", "lives"], 1, "Reported speech", "In reported speech the tense moves one step back.", "Reported speech এ tense এক ধাপ পিছিয়ে যায়।"],
    ["She has been working here ___ three years.", ["for", "since", "from", "at"], 0, "Prepositions of time", "'for' goes with a period of time.", "সময়ের পরিমাণের সাথে ‘for’ বসে।"],
    ["You ___ wear a helmet. It is the law.", ["must", "might", "can", "may"], 0, "Modal verbs", "'must' shows a strong obligation.", "‘must’ দিয়ে কঠোর বাধ্যবাধকতা বোঝানো হয়।"],
    ["I am looking forward to ___ you.", ["see", "seeing", "saw", "seen"], 1, "Gerunds", "After 'looking forward to' we use the -ing form.", "‘looking forward to’ এর পরে verb+ing বসে।"],
  ]),
  mk([
    ["Had she known the truth, she ___ differently.", ["would act", "would have acted", "will act", "acted"], 1, "Inversion", "'Had she known' means 'If she had known'; the result uses 'would have + past participle'.", "‘Had she known’ মানে ‘If she had known’; ফলাফলে ‘would have + past participle’ বসে।"],
    ["Hardly ___ the room when the lights went out.", ["he entered", "did he enter", "had he entered", "he had entered"], 2, "Inversion", "After 'Hardly' we use 'had + subject + past participle'.", "‘Hardly’ এর পরে ‘had + subject + past participle’ বসে।"],
    ["The manager, along with his assistants, ___ attending.", ["are", "were", "is", "have"], 2, "Subject-verb agreement", "The subject is 'The manager' (singular); 'along with…' does not change it.", "মূল কর্তা ‘The manager’ একবচন; ‘along with’ এটি বদলায় না।"],
    ["It is essential that he ___ on time.", ["arrives", "arrive", "arrived", "will arrive"], 1, "Subjunctive", "After 'essential that' we use the base form of the verb.", "‘essential that’ এর পরে verb এর মূল রূপ বসে।"],
    ["She insisted ___ paying for the meal.", ["in", "on", "at", "for"], 1, "Prepositions", "The verb 'insist' takes the preposition 'on'.", "‘insist’ এর সাথে ‘on’ বসে।"],
    ["By the time we arrived, the film ___.", ["started", "had started", "has started", "starts"], 1, "Past perfect", "The film started before we arrived, so we use the past perfect.", "আমরা পৌঁছানোর আগেই ফিল্ম শুরু হয়েছিল, তাই past perfect।"],
    ["She denied ___ the window.", ["break", "to break", "breaking", "broke"], 2, "Gerunds", "'deny' is followed by the -ing form.", "‘deny’ এর পরে verb+ing বসে।"],
    ["The more you practise, ___ you become.", ["the better", "better", "the best", "best"], 0, "Comparatives", "'the more…, the better' links two changes.", "‘the more…, the better’ কাঠামোতে দুটি পরিবর্তন যুক্ত হয়।"],
  ]),
  mk([
    ["Not only ___ the exam, but she also won a scholarship.", ["she passed", "did she pass", "she did pass", "passed she"], 1, "Inversion", "After 'Not only' at the start, the auxiliary comes first: 'did she pass'.", "‘Not only’ দিয়ে শুরু হলে auxiliary আগে বসে: ‘did she pass’।"],
    ["The proposal, ___ was rejected, had many merits.", ["which", "that", "what", "whom"], 0, "Relative clauses", "'which' adds extra information after a comma.", "কমার পরে বাড়তি তথ্য যোগ করতে ‘which’ বসে।"],
    ["By next year, he ___ here for a decade.", ["will work", "will have worked", "works", "has worked"], 1, "Future perfect", "We use the future perfect for an action that will be complete by a future time.", "ভবিষ্যতের কোনো সময় পর্যন্ত চলমান কাজের জন্য future perfect।"],
    ["I'd rather you ___ nothing about it.", ["say", "said", "saying", "to say"], 1, "Wishes and preferences", "After 'would rather' with a different subject we use the past form.", "‘would rather’ এর পরে ভিন্ন কর্তা হলে past form বসে।"],
    ["Seldom ___ such dedication.", ["we see", "do we see", "we do see", "see we"], 1, "Inversion", "After 'Seldom' at the start, the auxiliary comes before the subject.", "‘Seldom’ দিয়ে শুরু হলে auxiliary কর্তার আগে বসে।"],
    ["Were it not for your help, I ___ failed.", ["would have", "will have", "am", "had"], 0, "Conditionals", "'Were it not for' means 'If it were not for'; the result uses 'would have'.", "‘Were it not for’ মানে ‘If it were not for’; ফলাফলে ‘would have’ বসে।"],
    ["She spoke so quietly that I could ___ hear her.", ["hardly", "hard", "hardness", "harder"], 0, "Adverbs", "'hardly' means 'almost not'.", "‘hardly’ মানে ‘প্রায় না’।"],
    ["Neither the teacher nor the students ___ ready.", ["was", "were", "is", "has"], 1, "Subject-verb agreement", "With 'neither…nor' the verb agrees with the nearer subject, 'students'.", "‘neither…nor’ এ নিকটতম কর্তা ‘students’ অনুযায়ী ‘were’ বসে।"],
  ]),
];

// Reading passages (levels 2, 3 and 4). Each has 3 questions.
export type Story = { passage: string; qs: [string, string[], number, string, string][] };
export const STORIES: Record<number, Story> = {
  2: { passage: "Rina wanted to improve her English, so she joined a speaking club. At first she felt shy and spoke very little. After a month, she became more confident and even gave a short talk about her village.",
    qs: [["Why did Rina join the speaking club?", ["To improve her English", "To meet her teacher", "To sell books", "To learn cooking"], 0, "The text says she wanted to improve her English.", "লেখায় বলা আছে সে ইংরেজি উন্নত করতে চেয়েছিল।"],
         ["How did she feel at first?", ["Shy", "Angry", "Bored", "Proud"], 0, "The text says she felt shy.", "লেখায় বলা আছে সে লাজুক বোধ করছিল।"],
         ["What did she do after a month?", ["She gave a short talk", "She left the club", "She stopped speaking", "She moved away"], 0, "After a month she gave a short talk about her village.", "এক মাস পরে সে নিজের গ্রাম নিয়ে একটি ছোট বক্তৃতা দিয়েছিল।"]] },
  3: { passage: "The city council decided to reduce plastic waste. Shops must now charge for plastic bags, and residents are encouraged to bring their own. Officials say the plan has already cut plastic use significantly, although some people complain that it is inconvenient.",
    qs: [["What did the council decide to do?", ["Reduce plastic waste", "Close all shops", "Build a park", "Raise bus fares"], 0, "The first sentence states the decision.", "প্রথম বাক্যেই সিদ্ধান্তটি বলা আছে।"],
         ["What are residents encouraged to do?", ["Bring their own bags", "Stay at home", "Buy more plastic", "Visit the council"], 0, "Residents are encouraged to bring their own bags.", "বাসিন্দাদের নিজের ব্যাগ আনতে উৎসাহ দেওয়া হচ্ছে।"],
         ["What do some people say about the plan?", ["It is inconvenient", "It is free", "It is secret", "It is too cheap"], 0, "Some people complain that it is inconvenient.", "কেউ কেউ অভিযোগ করেছে যে এটি অসুবিধাজনক।"]] },
  4: { passage: "Although the start-up was founded with limited funds, its founders collaborated closely and adapted quickly to feedback. Within two years, revenue had increased substantially, which convinced several investors to support further expansion.",
    qs: [["What helped the start-up succeed?", ["Close collaboration and quick adaptation", "Large initial funds", "Famous advertising", "Lower prices"], 0, "The founders collaborated closely and adapted to feedback.", "প্রতিষ্ঠাতারা ঘনিষ্ঠভাবে সহযোগিতা করেছিল এবং প্রতিক্রিয়া অনুযায়ী নিজেদের বদলেছিল।"],
         ["What happened to revenue within two years?", ["It increased substantially", "It fell", "It stayed the same", "It disappeared"], 0, "Revenue had increased substantially.", "আয় উল্লেখযোগ্যভাবে বেড়েছিল।"],
         ["What did several investors decide?", ["To support expansion", "To withdraw", "To close the company", "To replace the founders"], 0, "They were convinced to support further expansion.", "তারা আরও সম্প্রসারণে সমর্থন দিতে রাজি হয়েছিল।"]] },
};
