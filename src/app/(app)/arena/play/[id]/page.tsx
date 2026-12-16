"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, Flame, Volume2, X } from "lucide-react";
import Ring from "@/components/ui/Ring";
import { useI18n } from "@/components/i18n/LangProvider";
import { useArena } from "@/store/arenaStore";
import { DAILY_TARGET, GAMES, LEVELS, reward, timerFor } from "@/lib/arena";
import { buildRound, type RQ } from "@/lib/rounds";
import type { MistakeIn } from "@/lib/mistakes";
import { canSpeak, speakText, stopSpeaking } from "@/lib/speech";

export default function Play() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t, n, lang } = useI18n();
  const L = lang === "bn" ? 1 : 0;
  const { levelIdx, plays, dailyXp, finishRound } = useArena();
  const game = GAMES.find((g) => g.id === id);
  const lvl = LEVELS[levelIdx];
  const blocked = !game || levelIdx < game.minLevel || (plays[id] ?? 0) >= game.limit;
  const [qs] = useState<RQ[]>(() => (game && !blocked ? buildRound(game, levelIdx, lang) : []));
  const base = game ? timerFor(game, levelIdx) : 20;

  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [res, setRes] = useState<"ok" | "bad" | null>(null);
  const [hints, setHints] = useState(lvl.hints);
  const [gone, setGone] = useState<number[]>([]);
  const [showWhy, setShowWhy] = useState(false);
  const [left, setLeft] = useState(base);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [missed, setMissed] = useState<MistakeIn[]>([]);
  const [saving, setSaving] = useState(false);
  const start = useRef(Date.now());

  useEffect(() => { if (blocked) router.replace("/arena"); }, [blocked, router]);
  useEffect(() => () => stopSpeaking(), []);

  const q = qs[i];
  useEffect(() => { if (q?.speak && canSpeak()) speakText(q.speak); }, [q]);
  useEffect(() => {
    if (blocked || res !== null || !q) return;
    if (left <= 0) { resolve(false, "—"); return; }
    const timer = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, res, blocked, q]);

  if (blocked || !game || !q) return null;
  const total = qs.length;
  const roundXp = Math.round((reward(game, levelIdx) * correct) / total);

  function resolve(ok: boolean, chosen: string) {
    if (res !== null) return;
    setRes(ok ? "ok" : "bad");
    if (ok) { setCorrect((c) => c + 1); const s = streak + 1; setStreak(s); setBest((b) => Math.max(b, s)); }
    else {
      setStreak(0);
      let wrong = chosen, right = q.correctText;
      if (q.id.startsWith("gap")) { wrong = q.shownText.replace("___", chosen); right = q.shownText.replace("___", q.correctText); }
      else if (q.id.startsWith("voc")) wrong = `${q.shownText} = ${chosen}`;
      else if (q.id.startsWith("sto")) { wrong = `${q.shownText} → ${chosen}`; right = `${q.shownText} → ${q.correctText}`; }
      setMissed((m) => [...m, { source: "arena", topic: q.topic, wrong, correct: right, reasonEn: q.why[0], reasonBn: q.why[1] }]);
    }
  }
  function pickOpt(k: number) { if (res !== null) return; setSel(k); resolve(k === q.a, q.opts[k]); }
  function checkBuild() { const s = picked.map((k) => q.chips![k]).join(" "); resolve(s === q.answer, s || "—"); }
  function hint() {
    if (res !== null || hints <= 0) return;
    if (q.kind === "mcq") { const wrong = q.opts.map((_, k) => k).filter((k) => k !== q.a && !gone.includes(k)); if (wrong.length > 1) { setGone([...gone, wrong[0]]); setHints(hints - 1); } }
    else { setShowWhy(true); setHints(hints - 1); }
  }
  async function next() {
    if (i < total - 1) { setI(i + 1); setSel(null); setPicked([]); setRes(null); setGone([]); setShowWhy(false); setLeft(base); return; }
    setSaving(true); stopSpeaking();
    const secs = Math.round(((Date.now() - start.current) / 1000 / total) * 10) / 10;
    await finishRound({ gameId: id, correct, total, xp: roundXp, seconds: secs, bestStreak: best, mistakes: missed });
    router.push("/arena/results");
  }

  const stats: [string, string, number | null][] = [
    [t("pl.today"), `${n(Math.min(dailyXp + roundXp, DAILY_TARGET))} / ${n(DAILY_TARGET)}`, ((dailyXp + roundXp) / DAILY_TARGET) * 100],
    [t("pl.round"), `+${n(roundXp)} ${t("common.xp")}`, null],
    [t("pl.correctSoFar"), t("ar.of", { a: n(correct), b: n(i + (res !== null ? 1 : 0)) }), null],
  ];
  const sentenceNow = picked.map((k) => q.chips![k]).join(" ");

  return (
    <div className="space-y-5 rounded-[28px] bg-brand-dark p-6 text-white sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <button onClick={() => { stopSpeaking(); router.push("/arena"); }} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold"><X size={16} /> {t("pl.quit")}</button>
        <div className="text-center"><p className="font-bold">{t(`gm.${game.id}`)}</p><p className="text-[13px] text-white/80">{t("pl.qOf", { l: t(`level.${levelIdx}`), a: n(i + 1), b: n(total) })}</p></div>
        <Ring pct={(left / base) * 100} size={64} stroke={7} color={left <= 5 ? "#FFC93C" : "#FFFFFF"}><b className="text-lg">{n(Math.max(left, 0))}</b></Ring>
      </header>

      <div className="grid gap-3.5 sm:grid-cols-3">
        {stats.map(([l, v, p]) => (
          <div key={l} className="rounded-[18px] bg-white/10 px-5 py-3.5">
            <p className="text-xs font-semibold tracking-[0.1em] text-white/80">{l}</p><b className="text-[22px]">{v}</b>
            {p !== null && <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-sun" style={{ width: `${Math.min(100, p)}%` }} /></div>}
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-1.5" aria-hidden="true">{qs.map((_, k) => <i key={k} className={`h-2 rounded-full ${k === i ? "w-7 bg-sun" : k < i ? "w-3.5 bg-white" : "w-3.5 bg-white/30"}`} />)}</div>

      <section className="rounded-[28px] border border-line bg-white p-7 text-ink sm:p-9">
        <p className="text-[13px] font-semibold tracking-[0.12em] text-brand">{q.prompt[L].toUpperCase()}</p>
        {game.kind === "story" || q.id.startsWith("sto") ? <p className="mt-3 rounded-2xl bg-canvas p-4 text-[15px] leading-relaxed">{q.passage}</p> : null}
        {q.id.startsWith("gap") && <h1 className="mb-7 mt-3 text-2xl font-bold tracking-tight sm:text-[34px] sm:leading-tight">{q.passage}</h1>}
        {q.id.startsWith("voc") && <h1 className="mb-7 mt-3 text-2xl font-bold tracking-tight sm:text-[34px]">{q.shownText}</h1>}
        {q.id.startsWith("sto") && <h1 className="mb-7 mt-4 text-xl font-bold tracking-tight sm:text-2xl">{q.shownText}</h1>}
        {q.id.startsWith("lis") && (
          <div className="mb-7 mt-4">
            <button onClick={() => (canSpeak() ? speakText(q.speak!) : undefined)} className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark"><Volume2 size={18} /> {t("pl.play")}</button>
            {!canSpeak() && <p className="mt-2 text-sm text-[#C23A3A]">{t("pl.noVoice")}</p>}
          </div>
        )}
        {q.id.startsWith("bld") && <h1 className="mb-4 mt-3 text-xl font-bold sm:text-2xl">{t("pl.tapWords")}</h1>}

        {q.kind === "mcq" ? (
          <div role="group" className="grid gap-3.5 sm:grid-cols-2">
            {q.opts.map((o, k) => {
              const hidden = gone.includes(k), right = res !== null && k === q.a, wrong = sel === k && k !== q.a;
              return (
                <button key={o + k} disabled={hidden || res !== null} onClick={() => pickOpt(k)}
                  className={`flex min-h-[64px] items-center gap-3.5 rounded-2xl border-2 px-5 py-2 text-left text-lg font-semibold transition ${hidden ? "opacity-30" : ""} ${right ? "border-[#1E8A52] bg-[#E6F5EC]" : wrong ? "border-[#C23A3A] bg-[#FDECEC]" : "border-line bg-white hover:border-brand"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[15px] ${right ? "bg-[#1E8A52] text-white" : wrong ? "bg-[#C23A3A] text-white" : "bg-brand-soft text-brand-dark"}`}>
                    {right ? <Check size={18} strokeWidth={3} /> : wrong ? <X size={18} strokeWidth={3} /> : "ABCD"[k]}
                  </span>{o}
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">{t("pl.yourSentence")}</p>
            <div className={`mb-4 flex min-h-[64px] flex-wrap gap-2 rounded-2xl border-2 p-3 ${res === "ok" ? "border-[#1E8A52] bg-[#E6F5EC]" : res === "bad" ? "border-[#C23A3A] bg-[#FDECEC]" : "border-line"}`}>
              {picked.map((k, pos) => <button key={pos} disabled={res !== null} onClick={() => setPicked(picked.filter((_, p2) => p2 !== pos))} className="rounded-xl bg-brand px-3.5 py-2 text-base font-semibold text-white">{q.chips![k]}</button>)}
            </div>
            <div className="flex flex-wrap gap-2">
              {q.chips!.map((c, k) => <button key={k} disabled={res !== null || picked.includes(k)} onClick={() => setPicked([...picked, k])} className="rounded-xl border-2 border-line bg-white px-3.5 py-2 text-base font-semibold hover:border-brand disabled:opacity-30">{c}</button>)}
            </div>
            {res === null && (
              <div className="mt-4 flex gap-3">
                <button disabled={!picked.length} onClick={checkBuild} className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-white disabled:opacity-40">{t("pl.check")}</button>
                <button onClick={() => setPicked([])} className="inline-flex h-11 items-center rounded-full bg-brand-soft px-6 text-sm font-semibold text-brand-dark">{t("pl.clear")}</button>
              </div>
            )}
            {res === "bad" && sentenceNow !== q.answer && <p className="mt-3 text-sm font-semibold text-[#C23A3A]">{t("pl.answerIs", { x: q.answer ?? "" })}</p>}
          </div>
        )}

        {(res !== null || showWhy) && (
          <div className={`mt-5 rounded-xl px-4 py-3 text-sm ${res === "ok" ? "bg-[#E6F5EC] text-[#14532D]" : res === "bad" ? "bg-[#FDECEC] text-[#7A1F1F]" : "bg-brand-soft text-brand-dark"}`}>
            {res && <p className="mb-1 font-bold">{res === "ok" ? t("pl.correct") : t("pl.wrong")}{res === "bad" && q.kind === "mcq" ? ` ${t("pl.answerIs", { x: q.opts[q.a] })}` : ""}</p>}
            <p>{q.why[L]}</p>{lang === "en" && <p className="mt-1 opacity-90">{q.why[1]}</p>}
          </div>
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button onClick={hint} disabled={hints <= 0 || res !== null} className="inline-flex h-11 items-center rounded-full bg-white/15 px-5 text-sm font-semibold disabled:opacity-50">{t("pl.hint", { n: n(hints) })}</button>
          <button onClick={() => setShowWhy(true)} className="inline-flex h-11 items-center rounded-full bg-white/15 px-5 text-sm font-semibold">{t("pl.showHint")}</button>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-4 py-2 text-sm font-semibold text-ink"><Flame size={16} /> {t("pl.streak", { n: n(streak) })}</span>
          {res !== null && <button onClick={next} disabled={saving} className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-brand-dark">{saving ? t("pl.saving") : i < total - 1 ? t("pl.next") : t("pl.finish")}</button>}
        </div>
      </footer>
    </div>
  );
}
