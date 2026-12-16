"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Target, Trophy } from "lucide-react";
import { useI18n } from "@/components/i18n/LangProvider";
import { useArena, levelPct, accPct } from "@/store/arenaStore";
import { ACCURACY_NEEDED, DAILY_TARGET, LEVELS } from "@/lib/arena";
import { topicLabel } from "@/lib/mistakes";

export default function Results() {
  const router = useRouter();
  const { t, n, lang } = useI18n();
  const { last, levelIdx, levelXp, dailyXp, gamesToday, plays, acc, saveError } = useArena();
  useEffect(() => { if (!last) router.replace("/arena"); }, [last, router]);
  if (!last) return null;

  const hit = dailyXp >= DAILY_TARGET, a = accPct(acc), nxt = LEVELS[levelIdx + 1];
  const targets: [string, boolean][] = [["ar.t1", gamesToday >= 3], ["ar.t2", hit], ["ar.t3", a >= ACCURACY_NEEDED], ["ar.t4", Object.keys(plays).length >= 2]];
  const stats: [string, string][] = [[`${n(Math.round((last.correct / last.total) * 100))}%`, t("rs.acc")], [`${n(last.seconds)}${t("rs.sec")}`, t("rs.avg")], [n(last.bestStreak), t("rs.best")]];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-2xl border border-line bg-white p-8 text-center sm:p-10">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-sun text-ink">{last.leveledUp ? <Trophy size={40} /> : <Target size={40} />}</span>
        <h1 className="mb-1 mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{last.leveledUp ? t("rs.level") : hit ? t("rs.target") : t("rs.done")}</h1>
        <p className="text-muted">{t("rs.finished", { g: t(`gm.${last.gameId}`), a: n(last.correct), b: n(last.total) })}</p>
        <div className="mx-auto my-6 max-w-md rounded-2xl bg-brand-dark p-5 text-left text-white">
          <div className="flex flex-wrap items-baseline justify-between gap-1.5"><b className="text-3xl">+{n(last.xp)} {t("common.xp")}</b><span className="text-sm text-white/85">{t("rs.today", { a: n(Math.min(dailyXp, DAILY_TARGET)), b: n(DAILY_TARGET) })}</span></div>
          <div className="mt-3.5 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-sun" style={{ width: `${Math.min(100, (dailyXp / DAILY_TARGET) * 100)}%` }} /></div>
          {nxt && <p className="mt-3.5 text-sm text-white/90">{t("rs.toNext", { l: t(`level.${levelIdx}`), p: n(levelPct(levelIdx, levelXp)), x: n(LEVELS[levelIdx].goal - levelXp), n: t(`level.${levelIdx + 1}`) })}</p>}
        </div>
        {saveError && <p role="alert" className="mx-auto mb-5 max-w-md rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{t("ar.saveErr")}</p>}
        <div className="mb-6 flex flex-wrap gap-3">{stats.map(([v, l]) => <div key={l} className="min-w-[120px] flex-1 rounded-2xl bg-canvas p-4"><b className="text-2xl">{v}</b><p className="text-sm text-muted">{l}</p></div>)}</div>
        <div className="flex flex-wrap justify-center gap-3">
          {last.leveledUp && <Link href="/arena/level-up" className="inline-flex h-11 items-center rounded-full bg-sun px-6 text-sm font-semibold text-ink">{t("rs.seeNew")}</Link>}
          <Link href="/arena" className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark">{t("rs.again")}</Link>
          <Link href="/dashboard" className="inline-flex h-11 items-center rounded-full bg-brand-soft px-6 text-sm font-semibold text-brand-dark">{t("rs.home")}</Link>
        </div>
      </section>
      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-2 text-lg font-bold text-ink">{t("ar.targets")}</h2>
          {targets.map(([k, d]) => (<div key={k} className="flex items-center gap-3 border-t border-line py-2.5"><span className={`flex h-7 w-7 items-center justify-center rounded-full ${d ? "bg-brand text-white" : "border-2 border-line"}`}>{d && <Check size={15} strokeWidth={3} />}</span><span className="text-sm">{t(k)}</span></div>))}
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-1.5 text-lg font-bold text-ink">{t("rs.saved")}</h2>
          {last.mistakes.length ? (
            <>
              <p className="mb-3.5 text-sm text-muted">{t("rs.savedN", { n: n(last.mistakes.length) })}</p>
              <ul className="space-y-2.5">{last.mistakes.map((m, k) => (
                <li key={k} className="rounded-xl bg-brand-soft px-3.5 py-3 text-sm text-brand-dark">
                  <p className="font-semibold">{m.correct}</p><p className="text-xs opacity-80">{topicLabel(t, m.topic)}</p><p className="mt-1">{lang === "bn" ? m.reasonBn : m.reasonEn}</p>
                </li>))}</ul>
              <Link href="/mistakes" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">{t("rs.review")}</Link>
            </>
          ) : <p className="text-sm text-muted">{t("rs.none")}</p>}
        </section>
      </div>
    </div>
  );
}
