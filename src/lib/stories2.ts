import type { Story } from "./questions";
// Extra reading passages (3 questions each). The first answer is always the correct one; the game shuffles the options.
export const EXTRA_STORIES: Record<number, Story[]> = {
  2: [
    { passage: "Karim takes the bus to work every morning. Yesterday the bus was late, so he walked for twenty minutes. He arrived at the office a little tired, but he was happy because he did not miss the meeting.",
      qs: [["How does Karim usually go to work?", ["By bus", "On foot", "By car", "By train"], 0, "The text says he takes the bus every morning.", "লেখায় বলা আছে সে প্রতিদিন সকালে বাসে যায়।"],
           ["Why did he walk yesterday?", ["The bus was late", "He likes walking", "His car broke down", "It was a holiday"], 0, "The bus was late, so he walked.", "বাস দেরি করেছিল, তাই সে হেঁটেছিল।"],
           ["Why was he happy at the office?", ["He did not miss the meeting", "He got a new job", "He met a friend", "He finished early"], 0, "He was happy because he did not miss the meeting.", "সে খুশি ছিল কারণ সে মিটিং মিস করেনি।"]] },
    { passage: "Nila has a small garden behind her house. She grows tomatoes and chillies, and she waters them every evening. Last month, her neighbour asked her for some seeds, and she was glad to share them.",
      qs: [["What does Nila grow?", ["Tomatoes and chillies", "Rice and wheat", "Roses and lilies", "Mangoes"], 0, "She grows tomatoes and chillies.", "সে টমেটো ও মরিচ ফলায়।"],
           ["When does she water the plants?", ["Every evening", "Every morning", "Once a week", "Only at night"], 0, "She waters them every evening.", "সে প্রতিদিন সন্ধ্যায় পানি দেয়।"],
           ["What did her neighbour ask for?", ["Some seeds", "Some money", "Some tools", "Some chillies"], 0, "Her neighbour asked for some seeds.", "প্রতিবেশী কিছু বীজ চেয়েছিল।"]] },
  ],
  3: [
    { passage: "Many universities now offer online courses, which allow students to study from home. Supporters say this makes education more affordable and flexible. However, critics argue that students miss the personal contact with teachers, and some find it hard to stay motivated without a fixed timetable.",
      qs: [["What do online courses allow students to do?", ["Study from home", "Skip all exams", "Meet teachers daily", "Live at university"], 0, "They allow students to study from home.", "এগুলো শিক্ষার্থীদের বাড়ি থেকে পড়তে দেয়।"],
           ["What do supporters believe?", ["Education becomes cheaper and more flexible", "Teachers become unnecessary", "Exams become easier", "Universities will close"], 0, "They say it is more affordable and flexible.", "তারা বলে এটি সাশ্রয়ী ও নমনীয়।"],
           ["What is one problem that critics mention?", ["Students may lose motivation", "Courses cost too much", "The internet is free", "Teachers are too strict"], 0, "Some students find it hard to stay motivated.", "কিছু শিক্ষার্থীর অনুপ্রেরণা ধরে রাখা কঠিন হয়।"]] },
    { passage: "Last summer, Amina volunteered at a local library for two months. She organised books, helped children choose stories, and even started a weekly reading club. Although the work was unpaid, she says the experience taught her patience and improved her confidence.",
      qs: [["What did Amina do last summer?", ["She volunteered at a library", "She joined a school", "She worked in a bank", "She travelled abroad"], 0, "She volunteered at a local library.", "সে একটি স্থানীয় লাইব্রেরিতে স্বেচ্ছাসেবা করেছিল।"],
           ["What did she start?", ["A weekly reading club", "A bookshop", "A cooking class", "A new school"], 0, "She started a weekly reading club.", "সে সাপ্তাহিক পাঠচক্র শুরু করেছিল।"],
           ["What does Amina say she gained?", ["Patience and confidence", "Money and fame", "A new degree", "A new house"], 0, "She says it taught her patience and confidence.", "সে বলে এতে ধৈর্য ও আত্মবিশ্বাস বেড়েছে।"]] },
  ],
  4: [
    { passage: "Economists have long debated whether remote work boosts productivity. A recent study of several firms found that employees completed more tasks at home, yet managers reported that collaboration suffered. The researchers concluded that the best outcome may come from a hybrid model, in which staff split their time between home and office.",
      qs: [["What did the study find about employees at home?", ["They completed more tasks", "They completed fewer tasks", "They quit more often", "They worked fewer hours"], 0, "Employees completed more tasks at home.", "বাড়িতে কর্মীরা বেশি কাজ শেষ করেছিল।"],
           ["What concern did managers raise?", ["Collaboration suffered", "Salaries were too high", "Offices were too small", "Tasks were unclear"], 0, "Managers reported that collaboration suffered.", "ম্যানেজাররা জানিয়েছে সহযোগিতা কমে গিয়েছিল।"],
           ["What did the researchers conclude?", ["A hybrid model may work best", "Everyone should work at home", "Offices should close", "Managers should work more"], 0, "They concluded that a hybrid model may be best.", "তারা সিদ্ধান্তে এসেছে যে হাইব্রিড পদ্ধতি সবচেয়ে ভালো হতে পারে।"]] },
    { passage: "The old lighthouse, abandoned for decades, was nearly demolished last year. Local residents, however, campaigned tirelessly to save it, raising enough funds to restore its crumbling walls. Today it attracts thousands of visitors, and the town has quietly come to regard it as a symbol of community determination.",
      qs: [["What nearly happened to the lighthouse?", ["It was nearly demolished", "It was sold", "It was moved", "It was painted"], 0, "It was nearly demolished last year.", "গত বছর এটি প্রায় ভেঙে ফেলা হচ্ছিল।"],
           ["How did residents save it?", ["They campaigned and raised funds", "They sold the town", "They built a new one", "They asked tourists to leave"], 0, "They campaigned and raised enough funds.", "তারা প্রচারণা চালিয়েছে এবং তহবিল সংগ্রহ করেছে।"],
           ["What does the lighthouse symbolise today?", ["Community determination", "Government power", "Old technology", "Tourism fees"], 0, "The town regards it as a symbol of community determination.", "শহরবাসী এটিকে সম্মিলিত দৃঢ়তার প্রতীক মনে করে।"]] },
  ],
};
