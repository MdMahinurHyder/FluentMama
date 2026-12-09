"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { displayName, useProfile } from "@/components/layout/ProfileProvider";
import { useI18n } from "@/components/i18n/LangProvider";
import Ring from "@/components/ui/Ring";
import LevelPath from "@/components/ui/LevelPath";
import { useArena, levelPct, accPct } from "@/store/arenaStore";
import { DAILY_TARGET, GAMES, LEVELS } from "@/lib/arena";
import { NAV } from "@/lib/nav";
import { supabase } from "@/lib/supabase";

const TILE: Record<string, { box: string; icon: string }> = {
  "/coach": { box: "bg-[#F0EBFC] text-ink border-transparent", icon: "bg-white text-brand" },
  "/arena": { box: "bg-ink text-white border-transparent", icon: "bg-white/15 text-sun" },
  "/words": { box: "bg-[#FFF1CC] text-ink border-transparent", icon: "bg-white text-[#6B4700]" },
  "/mistakes": { box: "bg-white text-ink border-line", icon: "bg-brand-soft text-brand" },
};

export default function Dashboard() {
  const { profile } = useProfile();
  const { t, n } = useI18n();
  const { levelIdx, levelXp, dailyXp, gamesToday, lastGame, roundsPlayed, acc, streak } = useArena();
  const [mistakeCount, setMistakeCount] = useState(0);
  useEffect(() => { supabase.from("mistakes").select("id", { count: "exact", head: true }).then(({ count }) => setMistakeCount(count ?? 0)); }, []);

  const h = new Date().getHours();
  const greet = h < 12 ? "home.morning" : h < 18 ? "home.afternoon" : "home.evening";
  const first = displayName(profile).split(" ")[0];
  const pct = levelPct(levelIdx, levelXp);
  const next = LEVELS[levelIdx + 1] ? t(`level.${levelIdx + 1}`) : "";
  const game = GAMES.find((g) => g.id === (lastGame ?? "fill-the-gap"))!;
  const need = Math.max(0, DAILY_TARGET - dailyXp);
  const stats: [string, string, string][] = [
    [t("home.levelL"), t(`level.${levelIdx}`), "bg-brand-soft text-brand-dark"], [t("home.xpL"), `${n(levelXp)} ${t("common.xp")}`, "bg-[#E9E4FA] text-brand-dark"],
    [t("home.streakL"), t("home.days", { n: n(streak) }), "bg-[#FFF1CC] text-[#6B4700]"], [t("home.accuracy"), acc.t ? `${n(accPct(acc))}%` : "–", "bg-white text-ink"],
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-8 rounded-[28px] bg-brand-dark p-7 text-white sm:p-9">
        <div className="flex flex-wrap justify-between gap-6">
          <div className="max-w-md">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t(greet)}, {first}</h1>
            <p className="mt-2 text-white/85">{next ? t("home.toNext", { p: n(pct), l: next }) : t("home.top")}</p>
          </div>
          <div className="w-full rounded-2xl bg-white/10 p-5 sm:w-[340px]">
            <p className="text-xs font-semibold tracking-[0.12em] text-white/80">{t("home.cont")}</p>
            <h2 className="mb-0.5 mt-1.5 text-xl font-bold">{t(`gm.${game.id}`)}</h2>
            <p className="mb-4 text-sm text-white/85">{t(`skill.${game.skill}`)} &middot; {t("home.about5")}</p>
            <Link href={`/arena/play/${game.id}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-sun px-6 text-sm font-semibold text-ink">{t("home.resume")} <ArrowRight size={18} /></Link>
          </div>
        </div>
        <LevelPath idx={levelIdx} pct={pct} dark />
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([l, v, c]) => (
          <div key={l} className={`rounded-2xl border border-line p-5 ${c}`}><p className="text-sm opacity-80">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>

      <section>
        <h2 className="mb-3.5 text-xl font-bold text-ink">{t("home.jump")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {NAV.filter((x) => TILE[x.href]).map(({ href, key, descKey, icon: Icon }) => {
            const s = TILE[href];
            return (
              <Link key={href} href={href} className={`flex flex-col gap-3.5 rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-card ${s.box}`}>
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.icon}`}><Icon size={22} /></span>
                  {href === "/arena" && <span className="rounded-full bg-sun px-2.5 py-1 text-xs font-semibold text-ink">{t("home.gamesToday", { n: n(gamesToday) })}</span>}
                  {href === "/mistakes" && mistakeCount > 0 && <span className="rounded-full bg-sun px-2.5 py-1 text-xs font-semibold text-ink">{t("home.mistakesTip", { n: n(mistakeCount) })}</span>}
                </div>
                <div><p className="text-[17px] font-bold">{t(key)}</p><p className="mt-1 text-sm opacity-80">{t(descKey)}</p></div>
                <span className="mt-auto flex items-center gap-1.5 text-sm font-semibold">{t("common.open")} <ArrowRight size={16} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="flex items-center gap-5 rounded-2xl border border-line bg-white p-6">
          <Ring pct={(dailyXp / DAILY_TARGET) * 100} size={92} stroke={10} color="#6B3FD4" track="#E9E3F6"><span className="text-lg font-bold text-ink">{n(Math.min(dailyXp, DAILY_TARGET))}</span></Ring>
          <div>
            <h2 className="text-lg font-bold text-ink">{t("home.target")}</h2>
            <p className="mb-3 mt-1 text-sm text-muted">{need > 0 ? t("home.targetLeft", { x: n(need) }) : t("home.targetDone")}</p>
            <Link href="/arena" className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">{t("home.play")}</Link>
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-ink">{t("home.levelProg")}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">{next ? t("home.toLevel", { x: n(LEVELS[levelIdx].goal - levelXp), l: next }) : t(`level.${levelIdx}`)}</p>
          <div className="h-3 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div>
          <p className="mt-3 text-sm text-muted">{t("home.acc80")}</p>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-3 text-lg font-bold text-ink">{t("home.records")}</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">{t("home.rounds")}</dt><dd className="font-bold">{n(roundsPlayed)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t("home.accuracy")}</dt><dd className="font-bold">{acc.t ? `${n(accPct(acc))}%` : "–"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t("home.mistakesN")}</dt><dd className="font-bold">{n(mistakeCount)}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
