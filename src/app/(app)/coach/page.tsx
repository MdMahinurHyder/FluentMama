"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { BookmarkCheck, CheckCircle2, GraduationCap, Mic, Send, Settings2, Square, Users, Volume2 } from "lucide-react";
import { useI18n } from "@/components/i18n/LangProvider";
import { D } from "@/lib/i18n";
import { useProfile } from "@/components/layout/ProfileProvider";
import { offlineCoach, type CoachReply, type Mode } from "@/lib/coach";
import { saveMistakes, topicLabel } from "@/lib/mistakes";
import { canSpeak, getPref, getRecognition, loadVoices, setPref, speakSmart, speakText, stopSpeaking, voicesFor } from "@/lib/speech";
import { useCoach, type Msg, type Scenario } from "@/store/coachStore";

type Health = { configured: boolean; ok?: boolean; model?: string; error?: { status: number; message: string }; suggestions?: string[] };
const SCEN: Scenario[] = ["interview", "shopping", "presentation"];

export default function Coach() {
  const { t, lang } = useI18n();
  const { profile } = useProfile();
  const mode = useCoach((s) => s.mode), scenario = useCoach((s) => s.scenario), chats = useCoach((s) => s.chats);
  const readAloud = useCoach((s) => s.readAloud), talk = useCoach((s) => s.talk), hydrated = useCoach((s) => s.hydrated);
  const { setMode, setScenario, setReadAloud, setTalk, setChat, clearChat } = useCoach.getState();

  const key = mode === "roleplay" ? `roleplay:${scenario}` : mode;
  const msgs: Msg[] = chats[key] ?? [];
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState("");
  const [showBn, setShowBn] = useState<Record<number, boolean>>({});
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const [rate, setRate] = useState(0.95);
  const [health, setHealth] = useState<Health | null>(null);
  const [aiErr, setAiErr] = useState("");
  const msgsRef = useRef<Msg[]>([]); const loadingRef = useRef(false); const talkRef = useRef(false); const modeRef = useRef<Mode>("ask"); const readRef = useRef(false);
  const keyRef = useRef(key); const scenRef = useRef<Scenario>("interview"); const recRef = useRef<any>(null); const endRef = useRef<HTMLDivElement>(null);
  msgsRef.current = msgs; talkRef.current = talk; modeRef.current = mode; readRef.current = readAloud; keyRef.current = key; scenRef.current = scenario;

  // Load the saved conversations (they stay when you change pages or refresh).
  useEffect(() => {
    Promise.resolve(useCoach.persist.rehydrate()).then(() => useCoach.getState().ensureUser(profile.id));
    loadVoices().then(() => setVoices(voicesFor("en")));
    const p = getPref(); setVoiceName(p.voice); setRate(p.rate);
    return () => { stopSpeaking(); recRef.current?.abort?.(); };
  }, [profile.id]);

  // Ask the server whether the AI is connected, and why not if it is not.
  useEffect(() => { fetch("/api/coach").then((r) => r.json()).then(setHealth).catch(() => setHealth({ configured: false })); }, []);

  // Start every empty conversation with Mama's greeting.
  useEffect(() => {
    if (!hydrated || msgs.length > 0) return;
    const g = mode === "ask" ? "co.hi.ask" : mode === "speak" ? "co.hi.speak" : `co.hi.${scenario}`;
    setChat(key, () => [{ id: Date.now(), role: "assistant", content: "", key: g }]);
  }, [hydrated, msgs.length, key, mode, scenario, setChat]);
  useEffect(() => { stopSpeaking(); recRef.current?.abort?.(); setListening(false); setSpeaking(false); setNotice(""); }, [key]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length, loading]);

  function speak(text: string, l = "en-US") {
    if (l !== "en-US" && voicesFor("bn").length === 0) { setNotice(t("co.noBnVoice")); return; }
    setNotice(""); setSpeaking(true);
    const end = () => { setSpeaking(false); if (talkRef.current && modeRef.current === "speak" && l === "en-US") startListening(); };
    if (l === "en-US") speakSmart(text, l, end); else speakText(text, "bn-BD", undefined, end);
  }

  function startListening() {
    const rec = getRecognition();
    if (!rec) { setNotice(t("co.noMic")); return; }
    setNotice(""); stopSpeaking(); setSpeaking(false);
    rec.lang = "en-US"; rec.interimResults = true; rec.continuous = false;
    let finalText = "";
    rec.onresult = (e: any) => { let s = ""; for (let k = 0; k < e.results.length; k++) s += e.results[k][0].transcript; finalText = s; setInput(s); };
    rec.onerror = (e: any) => { setListening(false); if (e.error === "not-allowed" || e.error === "service-not-allowed") setNotice(t("co.micBlocked")); };
    rec.onend = () => { setListening(false); if (finalText.trim()) send(finalText); };
    recRef.current = rec; setListening(true);
    try { rec.start(); } catch { setListening(false); }
  }
  const stopListening = () => { recRef.current?.stop?.(); setListening(false); };

  async function send(text: string) {
    const v = text.trim();
    if (!v || loadingRef.current) return;
    const ck = keyRef.current, md = modeRef.current, sc = scenRef.current;
    setInput(""); loadingRef.current = true; setLoading(true); stopSpeaking();
    const userMsg: Msg = { id: Date.now(), role: "user", content: v };
    const history = [...msgsRef.current.filter((m) => !m.key), userMsg];
    const g0 = msgsRef.current.find((m) => m.key);
    const opening = g0?.key && D[g0.key] ? D[g0.key][0] : ""; // Mama's first line (in English) so the AI knows how the conversation started
    setChat(ck, (m) => [...m, userMsg]);
    let out: CoachReply;
    try {
      const r = await fetch("/api/coach", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })), mode: md, scenario: sc, level: profile.english_level, goal: profile.goal, hobbies: profile.hobbies ?? [], lang, opening, name: profile.full_name }) });
      if (!r.ok) throw new Error("bad");
      out = await r.json();
    } catch { out = offlineCoach(v, md, sc, profile.hobbies?.[0], history.length); }
    setChat(ck, (m) => m.map((x) => (x.id === userMsg.id ? { ...x, corrections: out.corrections, corrected: out.corrected, checker: out.checker, checked: true } : x))
      .concat({ id: Date.now() + 1, role: "assistant", content: out.reply, bn: out.replyBn, source: out.source }));
    loadingRef.current = false; setLoading(false);
    setAiErr(out.aiError ? `${out.aiError.status || ""} ${out.aiError.message}`.trim() : "");
    if (out.corrections.length) saveMistakes(out.corrections.map((c) => ({ source: "coach" as const, topic: c.topic || "Grammar", wrong: c.wrong, correct: c.right, reasonEn: c.why, reasonBn: c.whyBn }))).catch(() => {});
    if (readRef.current || modeRef.current === "speak") speak(out.reply); else if (talkRef.current) startListening();
  }

  const status = listening ? t("co.listening") : loading ? t("co.thinking") : speaking ? t("co.speaking") : "";
  const tabs: [Mode, string, typeof Mic][] = [["ask", "co.m.ask", GraduationCap], ["roleplay", "co.m.role", Users], ["speak", "co.m.speak", Mic]];
  const hasAi = msgs.some((m) => m.source === "ai"), offline = msgs.some((m) => m.source === "offline");
  const usedLt = msgs.some((m) => m.checker === "languagetool");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold tracking-tight text-ink">{t("co.title")}</h1><p className="mt-1.5 max-w-xl text-muted">{t("co.sub")}</p></div>
        <div role="tablist" aria-label={t("co.mode")} className="inline-flex rounded-full bg-brand-soft p-1">
          {tabs.map(([m, k, Icon]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${mode === m ? "bg-brand text-white" : "text-brand-dark hover:bg-white"}`}><Icon size={16} /> {t(k)}</button>
          ))}
        </div>
      </div>

      {mode === "roleplay" && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("co.scenario")}>
          {SCEN.map((s) => <button key={s} aria-pressed={scenario === s} onClick={() => setScenario(s)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${scenario === s ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>{t(`co.sc.${s}`)}</button>)}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={readAloud} onChange={(e) => setReadAloud(e.target.checked)} className="h-4 w-4 accent-[#6B3FD4]" />{t("co.readAloud")}</label>
        {mode === "speak" && <label className="flex items-center gap-2"><input type="checkbox" checked={talk} onChange={(e) => setTalk(e.target.checked)} className="h-4 w-4 accent-[#6B3FD4]" />{t("co.talk")}</label>}
        <button onClick={() => setVoiceOpen(!voiceOpen)} aria-expanded={voiceOpen} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><Settings2 size={15} /> {t("co.voice")}</button>
        <button onClick={() => clearChat(key)} className="font-semibold text-brand hover:underline">{t("co.new")}</button>
        {offline ? <span className="rounded-full bg-[#FFF1CC] px-3 py-1 text-xs font-semibold text-[#6B4700]">{t("co.offline")}</span> : hasAi && <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">{t("co.ai")}</span>}
      </div>

      {health && !health.configured && (
        <section className="rounded-2xl border border-[#F0DDA0] bg-[#FFF8E1] p-5 text-sm text-[#5A4300]">
          <p className="text-base font-bold">{t("co.setup.title")}</p>
          <p className="mt-1">{t("co.setup.why")}</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5"><li>{t("co.setup.s1")}</li><li>{t("co.setup.s2")}</li><li>{t("co.setup.s3")}</li></ol>
        </section>
      )}
      {health?.configured && !health.ok && (
        <section className="rounded-2xl border border-[#EBB5B5] bg-[#FDECEC] p-5 text-sm text-[#7A1F1F]">
          <p className="text-base font-bold">{t("co.fail.title")}</p>
          <p className="mt-1 font-mono text-xs">{health.error?.status ? `${health.error.status}: ` : ""}{health.error?.message}</p>
          <p className="mt-2">{t("co.fail.hint")}</p>
          {health.suggestions && health.suggestions.length > 0 && (<><p className="mt-2 font-semibold">{t("co.fail.models")}</p><p className="mt-1 font-mono text-xs">{health.suggestions.join("   ")}</p></>)}
        </section>
      )}
      {health?.ok && <p className="text-xs font-semibold text-[#14532D]">{t("co.ok", { m: health.model ?? "" })}</p>}
      {aiErr && <p className="rounded-lg bg-[#FFF8E1] px-3 py-2 text-xs text-[#5A4300]">{t("co.lastErr", { e: aiErr })}</p>}

      {voiceOpen && (
        <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="text-sm font-semibold text-ink">{t("co.voicePick")}
            <select value={voiceName} onChange={(e) => { setVoiceName(e.target.value); setPref({ voice: e.target.value }); }} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal">
              <option value="">{t("co.auto")}</option>
              {voices.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-ink">{t("co.speed")}: {rate.toFixed(2)}
            <input type="range" min={0.7} max={1.2} step={0.05} value={rate} onChange={(e) => { const r = Number(e.target.value); setRate(r); setPref({ rate: r }); }} className="mt-3 w-full accent-[#6B3FD4]" />
          </label>
          <button onClick={() => speak(t("co.testText"))} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"><Volume2 size={16} /> {t("co.test")}</button>
          <p className="text-sm text-muted sm:col-span-3">{t("co.voiceTip")}</p>
        </section>
      )}

      <section className="flex h-[56vh] min-h-[380px] flex-col rounded-2xl border border-line bg-white">
        <div className="flex-1 space-y-3 overflow-y-auto p-5" aria-live="polite">
          {msgs.map((m) => {
            const text = m.key ? t(m.key) : m.content;
            if (m.role === "user") {
              return (
                <div key={m.id} className="space-y-2">
                  <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-brand px-4 py-3 text-[15px] leading-relaxed text-white">{text}</div>
                  {m.checked && (m.corrections?.length ? (
                    <div className="ml-auto max-w-[85%] space-y-2 rounded-2xl border border-[#F0DDA0] bg-[#FFF8E1] p-3.5 text-sm text-[#5A4300]">
                      <p className="flex items-center gap-1.5 font-bold"><BookmarkCheck size={15} /> {t("co.fix")} · {t("co.savedM")}</p>
                      {m.corrected && m.corrected !== m.content && (
                        <p className="rounded-xl bg-white/80 p-2.5"><span className="text-xs font-bold">{t("co.corrected")}: </span><b>{m.corrected}</b>
                          {canSpeak() && <button onClick={() => speak(m.corrected!)} aria-label={t("co.listenEn")} className="ml-2 align-middle text-brand"><Volume2 size={14} /></button>}</p>
                      )}
                      {m.corrections.map((c, k) => (
                        <div key={k} className="rounded-xl bg-white/70 p-2.5">
                          <p><span className="line-through opacity-70">{c.wrong}</span> → <b>{c.right}</b> <span className="ml-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-dark">{topicLabel(t, c.topic)}</span></p>
                          <p className="mt-1">{t("co.why")}: {lang === "bn" && c.whyBn ? c.whyBn : c.why}</p>
                        </div>
                      ))}
                      <p className="text-xs opacity-80">{t("co.checkedBy", { x: t(`co.chk.${m.checker ?? "rules"}`) })}</p>
                    </div>
                  ) : (
                    <p className="ml-auto flex w-fit items-center gap-1.5 rounded-full bg-[#E6F5EC] px-3 py-1.5 text-xs font-semibold text-[#14532D]"><CheckCircle2 size={14} /> {t("co.noErrors")}</p>
                  ))}
                </div>
              );
            }
            return (
              <div key={m.id} className="max-w-[85%] space-y-2">
                <div className="rounded-2xl rounded-bl-sm bg-canvas px-4 py-3 text-[15px] leading-relaxed text-ink">
                  <p>{text}</p>
                  {showBn[m.id] && m.bn && <p className="mt-2 border-t border-line pt-2 text-muted">{m.bn}</p>}
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {canSpeak() && <button onClick={() => speak(text)} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-brand hover:bg-brand-soft"><Volume2 size={14} /> {t("co.listenEn")}</button>}
                  {m.bn && <button onClick={() => setShowBn((s) => ({ ...s, [m.id]: !s[m.id] }))} className="rounded-full border border-line px-3 py-1.5 text-brand hover:bg-brand-soft">{showBn[m.id] ? t("co.hideBn") : t("co.showBn")}</button>}
                  {m.bn && canSpeak() && <button onClick={() => speak(m.bn!, "bn-BD")} className="rounded-full border border-line px-3 py-1.5 text-brand hover:bg-brand-soft">{t("co.listenBn")}</button>}
                </div>
              </div>
            );
          })}
          {loading && <div className="max-w-[60%] rounded-2xl rounded-bl-sm bg-canvas px-4 py-3 text-sm text-muted">{t("co.thinking")}</div>}
          <div ref={endRef} />
        </div>

        <div className="border-t border-line p-4">
          {status && <p className="mb-2 text-sm font-semibold text-brand">{status}</p>}
          {notice && <p role="alert" className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{notice}</p>}
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2.5">
            <button type="button" onClick={listening ? stopListening : startListening} aria-label={listening ? t("co.stop") : t("co.mic")}
              className={`flex shrink-0 items-center justify-center rounded-full text-white transition ${mode === "speak" ? "h-14 w-14" : "h-11 w-11"} ${listening ? "animate-pulse bg-[#C23A3A]" : "bg-brand hover:bg-brand-dark"}`}>
              {listening ? <Square size={18} /> : <Mic size={mode === "speak" ? 24 : 18} />}
            </button>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("co.ph")} aria-label={t("co.ph")} className="h-11 flex-1 rounded-full border border-line px-4 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            <button type="submit" disabled={!input.trim() || loading} aria-label={t("co.send")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark disabled:opacity-40"><Send size={18} /></button>
          </form>
        </div>
      </section>
      {usedLt && <p className="text-xs text-muted"><a href="https://languagetool.org" target="_blank" rel="noopener noreferrer" className="underline">{t("co.ltCredit")}</a></p>}
    </div>
  );
}
