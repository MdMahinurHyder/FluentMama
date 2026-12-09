"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, Shuffle, Volume2, X } from "lucide-react";
import { useI18n } from "@/components/i18n/LangProvider";
import { WORDS, lookupOnline, randomMixed, searchLocal, type Online, type Word } from "@/lib/words";
import { canSpeak, speakText } from "@/lib/speech";

const band = (lv: number) => (lv <= 2 ? "wd.easy" : lv === 3 ? "wd.medium" : "wd.hard");
const bandStyle = (lv: number) => (lv <= 2 ? "bg-[#E6F5EC] text-[#14532D]" : lv === 3 ? "bg-[#FFF1CC] text-[#6B4700]" : "bg-[#FDECEC] text-[#7A1F1F]");

function Highlight({ text, word }: { text: string; word: string }) {
  const i = text.toLowerCase().indexOf(word.toLowerCase().slice(0, Math.max(3, word.length - 2)));
  if (i < 0) return <>{text}</>;
  const end = text.slice(i).search(/[\s.,!?]/);
  const j = end < 0 ? text.length : i + end;
  return <>{text.slice(0, i)}<mark className="rounded bg-sun/60 px-0.5 font-semibold text-ink">{text.slice(i, j)}</mark>{text.slice(j)}</>;
}

function WordCard({ w }: { w: Word }) {
  const { t, lang } = useI18n();
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-2xl font-bold text-ink">{w.w}</h3>
        {canSpeak() && <button onClick={() => speakText(w.w)} aria-label={`${t("wd.listen")}: ${w.w}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white"><Volume2 size={16} /></button>}
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{t(`pos.${w.pos}`)}</span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${bandStyle(w.lv)}`}>{t(band(w.lv))}</span>
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-canvas p-3"><p className="text-xs font-semibold text-muted">{lang === "bn" ? t("wd.bn") : t("wd.meaning")}</p><p className="mt-0.5 text-base font-semibold text-ink">{lang === "bn" ? w.bn : w.en}</p></div>
        <div className="rounded-xl bg-canvas p-3"><p className="text-xs font-semibold text-muted">{lang === "bn" ? t("wd.meaning") : t("wd.bn")}</p><p className="mt-0.5 text-base font-semibold text-ink">{lang === "bn" ? w.en : w.bn}</p></div>
      </div>
      <div className="rounded-xl bg-brand-soft p-3">
        <p className="text-xs font-semibold text-brand-dark">{t("wd.usage")}</p>
        <p className="mt-1 flex items-start justify-between gap-3 text-[15px] text-ink"><span><Highlight text={w.ex} word={w.w} /></span>
          {canSpeak() && <button onClick={() => speakText(w.ex)} aria-label={t("wd.listen")} className="shrink-0 text-brand"><Volume2 size={16} /></button>}</p>
      </div>
    </article>
  );
}

export default function WordsPage() {
  const { t, n } = useI18n();
  const [q, setQ] = useState("");
  const [lvFilter, setLvFilter] = useState<0 | 1 | 2 | 3>(0);
  const [mix, setMix] = useState<Word[]>([]);
  const [online, setOnline] = useState<Online | null>(null);
  const [searching, setSearching] = useState(false);
  const [shown, setShown] = useState(12);
  useEffect(() => setMix(randomMixed(6)), []);

  const local = useMemo(() => searchLocal(q), [q]);
  useEffect(() => {
    setOnline(null);
    const s = q.trim();
    if (s.length < 2 || local.length > 0 || !/^[a-zA-Z' -]+$/.test(s)) { setSearching(false); return; }
    setSearching(true);
    const timer = setTimeout(async () => { setOnline(await lookupOnline(s)); setSearching(false); }, 450);
    return () => clearTimeout(timer);
  }, [q, local.length]);

  const browse = WORDS.filter((w) => (lvFilter === 0 ? true : lvFilter === 1 ? w.lv <= 2 : lvFilter === 2 ? w.lv === 3 : w.lv >= 4));
  const searching_ = q.trim().length > 0;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight text-ink">{t("wd.title")}</h1><p className="mt-1.5 max-w-xl text-muted">{t("wd.sub")}</p></div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[260px] flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("wd.ph")} aria-label={t("wd.ph")} className="h-12 w-full rounded-full border border-line bg-white pl-11 pr-11 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
          {q && <button type="button" onClick={() => setQ("")} aria-label={t("wd.clear")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"><X size={18} /></button>}
        </label>
        <button onClick={() => { setQ(""); setMix(randomMixed(6)); }} className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark"><Shuffle size={18} /> {t("wd.shuffle")}</button>
      </div>

      {searching_ ? (
        <section className="space-y-4">
          {local.length > 0 && <p className="text-sm text-muted">{t("wd.results", { n: n(local.length) })} · {t("wd.src")}</p>}
          {local.map((w) => <WordCard key={w.w} w={w} />)}
          {searching && <p className="text-sm text-muted">{t("wd.searching")}</p>}
          {online && (
            <article className="rounded-2xl border border-line bg-white p-5">
              <p className="mb-2 text-xs font-semibold text-muted">{t("wd.online")}</p>
              <div className="flex items-center gap-2"><h3 className="text-2xl font-bold text-ink">{online.word}</h3>{online.phonetic && <span className="text-muted">{online.phonetic}</span>}
                {canSpeak() && <button onClick={() => speakText(online.word)} aria-label={t("wd.listen")} className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand"><Volume2 size={16} /></button>}</div>
              <div className="mt-3 space-y-4">
                {online.meanings.map((m, k) => (
                  <div key={k}>
                    <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{t(`pos.${["noun", "verb", "adjective", "adverb", "preposition", "pronoun", "conjunction", "interjection"].includes(m.pos) ? m.pos : "other"}`)}</span>
                    <ul className="mt-2 space-y-2 text-[15px]">{m.defs.map((d, j) => (
                      <li key={j}><p className="text-ink">{d.def}</p>{d.ex ? <p className="mt-1 rounded-lg bg-brand-soft px-3 py-2 text-brand-dark"><span className="text-xs font-semibold">{t("wd.usage")}: </span><Highlight text={d.ex} word={online.word} /></p> : null}</li>))}</ul>
                  </div>
                ))}
              </div>
            </article>
          )}
          {!searching && local.length === 0 && !online && <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-muted">{t("wd.none")}</p>}
        </section>
      ) : (
        <>
          <section>
            <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-bold text-ink">{t("wd.shuffle")}</h2><p className="text-sm text-muted">{t("wd.shuffled")}</p></div>
            <div className="grid gap-4 lg:grid-cols-2">{mix.map((w) => <WordCard key={w.w} w={w} />)}</div>
          </section>
          <section>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-ink">{t("wd.browse")}</h2>
              <div role="group" aria-label={t("wd.filter")} className="flex gap-2">
                {([[0, "common.all"], [1, "wd.easy"], [2, "wd.medium"], [3, "wd.hard"]] as [0 | 1 | 2 | 3, string][]).map(([v, k]) => (
                  <button key={v} aria-pressed={lvFilter === v} onClick={() => { setLvFilter(v); setShown(12); }} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${lvFilter === v ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>{t(k)}</button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">{browse.slice(0, shown).map((w) => <WordCard key={w.w} w={w} />)}</div>
            {shown < browse.length && <div className="mt-5 text-center"><button onClick={() => setShown(shown + 12)} className="inline-flex h-11 items-center rounded-full bg-brand-soft px-6 text-sm font-semibold text-brand-dark hover:bg-brand hover:text-white">{t("wd.more")}</button></div>}
          </section>
        </>
      )}
    </div>
  );
}
