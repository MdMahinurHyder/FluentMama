"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { useI18n } from "@/components/i18n/LangProvider";

type Msg = { from: "bot" | "me"; text?: string; key?: string };
const RULES: [RegExp, string][] = [
  [/sign ?up|register|account|join|সাইন|নিবন্ধন|অ্যাকাউন্ট|খুল/i, "bot.a2"],
  [/free|price|cost|pay|ফ্রি|বিনামূল্যে|দাম|টাকা/i, "bot.a3"],
  [/bangla|bengali|বাংলা|ভাষা/i, "bot.a4"],
  [/login|log in|password|forgot|লগ|পাসওয়ার্ড/i, "bot.a5"],
  [/what|about|fluent|কী|কি |ফ্লুয়েন্ট/i, "bot.a1"],
];
const QUICK: [string, string][] = [["bot.q1", "bot.a1"], ["bot.q2", "bot.a2"], ["bot.q3", "bot.a3"], ["bot.q4", "bot.a4"]];

export default function SupportBot() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", key: "bot.hi" }]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);

  function ask(label: string, answerKey: string, qKey?: string) {
    setMsgs((m) => [...m, qKey ? { from: "me", key: qKey } : { from: "me", text: label }, { from: "bot", key: answerKey }]);
  }
  function send(q: string) {
    const v = q.trim(); if (!v) return;
    const hit = RULES.find(([re]) => re.test(v));
    ask(v, hit ? hit[1] : "bot.fb"); setText("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ duration: 0.18 }}
            className="flex h-[480px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card" role="dialog" aria-label={t("bot.title")}>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <LogoMark size={30} />
              <div className="flex-1"><p className="text-sm font-semibold text-ink">{t("bot.title")}</p><p className="text-xs text-muted">{t("bot.sub")}</p></div>
              <button onClick={() => setOpen(false)} aria-label={t("bot.close")} className="text-muted hover:text-ink"><X size={18} /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {msgs.map((m, i) => (
                <div key={i} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === "me" ? "ml-auto rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-canvas text-ink"}`}>{m.key ? t(m.key) : m.text}</div>
              ))}
              <div ref={end} />
            </div>
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {QUICK.map(([q, a]) => <button key={q} onClick={() => ask(t(q), a, q)} className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-soft">{t(q)}</button>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 border-t border-line p-3">
              <input value={text} onChange={(e) => setText(e.target.value)} aria-label={t("bot.ph")} placeholder={t("bot.ph")} className="h-10 flex-1 rounded-lg border border-line px-3 text-sm focus:border-brand focus:outline-none" />
              <button type="submit" aria-label={t("bot.send")} className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white hover:bg-brand-dark"><Send size={16} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen(!open)} aria-label={open ? t("bot.close") : t("bot.open")} className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-card transition hover:scale-105">{open ? <X size={24} /> : <MessageCircle size={24} />}</button>
    </div>
  );
}
