"use client";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { useI18n } from "@/components/i18n/LangProvider";
import { useArena } from "@/store/arenaStore";
import { GAMES, LEVELS } from "@/lib/arena";
import { GRAMMAR } from "@/lib/questions";

export default function LevelUp() {
  const { t, n } = useI18n();
  const { levelIdx, levelUpFrom, clearLevelUp } = useArena();
  const from = Math.min(levelUpFrom ?? levelIdx, LEVELS.length - 2), to = from + 1;
  const rows = (i: number): [string, string][] => [
    [t("lu.sent"), t(`lv.sent.${i}`)], [t("lu.gram"), t(`lv.gram.${i}`)], [t("lu.timer"), t("lu.seconds", { n: n(LEVELS[i].timer) })],
    [t("lu.hints"), n(LEVELS[i].hints)], [t("lu.reward"), `+${n(Math.round(20 * LEVELS[i].mult))} ${t("common.xp")}`],
  ];
  const opensStory = GAMES.some((g) => g.minLevel === to);

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] bg-brand-dark p-9 text-center text-white sm:p-10">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-sun text-ink"><ArrowUp size={42} strokeWidth={2.5} /></span>
        <h1 className="mb-1.5 mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{t("lu.title")}</h1>
        <p className="text-xl text-white/90">{t(`level.${from}`)} &rarr; <b className="text-sun">{t(`level.${to}`)}</b></p>
        <p className="mt-2.5 text-white/80">{t("lu.earned", { x: n(LEVELS[from].goal) })}</p>
      </section>
      <section>
        <h2 className="mb-3.5 text-xl font-bold text-ink">{t("lu.harder")}</h2>
        <div className="flex flex-wrap gap-5">
          {[from, to].map((i, k) => (
            <div key={i} className={`min-w-[280px] flex-1 rounded-[22px] border p-6 ${k ? "border-brand-dark bg-brand-dark text-white" : "border-line bg-white text-ink"}`}>
              <p className={`text-xs font-semibold tracking-[0.12em] ${k ? "text-sun" : "text-brand"}`}>{t(`level.${i}`).toUpperCase()}</p>
              {rows(i).map(([a, b]) => <div key={a} className={`flex justify-between gap-3 border-t py-3 text-[15px] ${k ? "border-white/20" : "border-line"}`}><span className="opacity-80">{a}</span><b>{b}</b></div>)}
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="mb-3.5 text-lg font-bold text-ink">{t("lu.example")}</h2>
        <div className="flex flex-wrap gap-4">
          {[from, to].map((i, k) => (
            <div key={i} className={`min-w-[260px] flex-1 rounded-2xl p-5 ${k ? "bg-brand-soft" : "bg-canvas"}`}>
              <span className={`text-xs font-semibold ${k ? "text-brand-dark" : "text-muted"}`}>{t(`level.${i}`).toUpperCase()}</span>
              <p className="mt-2 text-xl font-semibold text-ink">{GRAMMAR[i][0].q}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6">
        <div><b className="text-ink">{t("lu.unlocked")}</b><p className="mt-1 text-sm text-muted">{t("lu.every", { l: t(`level.${to}`) })} {opensStory ? t("lu.story") : ""}</p></div>
        <Link href="/arena" onClick={clearLevelUp} className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark">{t("lu.start", { l: t(`level.${to}`) })}</Link>
      </section>
    </div>
  );
}
