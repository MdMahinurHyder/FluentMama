import type { Entry } from "./common";
export const coach3: Record<string, Entry> = {
  "co.setup.title": ["Mama needs an AI key to chat", "চ্যাট করতে মামার একটি এআই কী দরকার"],
  "co.setup.why": ["Right now only the basic offline checker is running, so replies are simple. With an AI key, Mama answers your questions, plays real role-play characters and checks every mistake.", "এখন শুধু সাধারণ অফলাইন যাচাই চলছে, তাই উত্তর সরল। এআই কী থাকলে মামা আপনার প্রশ্নের উত্তর দেবে, বাস্তব চরিত্রে অভিনয় করবে এবং প্রতিটি ভুল ধরবে।"],
  "co.setup.s1": ["Open aistudio.google.com/apikey, sign in and click “Create API key”.", "aistudio.google.com/apikey খুলুন, সাইন ইন করুন এবং “Create API key” চাপুন।"],
  "co.setup.s2": ["In your project's .env.local file, set AI_API_KEY, AI_BASE_URL and AI_MODEL (see .env.local.example).", "প্রজেক্টের .env.local ফাইলে AI_API_KEY, AI_BASE_URL ও AI_MODEL বসান (.env.local.example দেখুন)।"],
  "co.setup.s3": ["Stop the server (Ctrl+C), run npm run dev again, then refresh this page.", "সার্ভার বন্ধ করুন (Ctrl+C), npm run dev আবার চালান, তারপর এই পেজ রিফ্রেশ করুন।"],
  "co.fail.title": ["The AI service did not answer", "এআই সেবা সাড়া দেয়নি"],
  "co.fail.hint": ["Check your key, AI_BASE_URL and AI_MODEL in .env.local, then restart the server.", "আপনার কী, AI_BASE_URL ও AI_MODEL (.env.local) দেখে সার্ভার আবার চালু করুন।"],
  "co.fail.models": ["Models your key can use (copy one into AI_MODEL):", "আপনার কী যেসব মডেল ব্যবহার করতে পারে (একটি AI_MODEL এ বসান):"],
  "co.ok": ["AI connected: {m}", "এআই সংযুক্ত: {m}"],
  "co.lastErr": ["The last AI call failed, so Mama used the offline coach: {e}", "শেষ এআই কল ব্যর্থ হয়েছে, তাই মামা অফলাইন কোচ ব্যবহার করেছে: {e}"],
};
