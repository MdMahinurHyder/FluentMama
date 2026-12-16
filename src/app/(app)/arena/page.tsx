"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock, Flame, Lock } from "lucide-react";
import Ring from "@/components/ui/Ring";
import LevelPath from "@/components/ui/LevelPath";
import { useI18n } from "@/components/i18n/LangProvider";
import { useArena, levelPct, accPct } from "@/store/arenaStore";
import { ACCURACY_NEEDED, DAILY_TARGET, GAMES, LEVELS, reward, timerFor } from "@/lib/arena";
import { supabase } from "@/lib/supabase";

type Row = { game_id: string; level_idx: number; correct: number; total: number; xp: number; created_at: string };

export default function ArenaLobby() {
  const { t, n, lang } = useI18n();
  const { levelIdx, levelXp, dailyXp, gamesToday, plays, acc, streak } = useArena();
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    supabase.from("game_rounds").select("game_id,level_idx,correct,total,xp,created_at").order("created_at", { ascending: false }).limit(200)
      .then(({ data }) => setRows((data as Row[]) ?? []));
  }, [gamesToday]);

  const lvl = LEVELS[levelIdx], nxt = LEVELS[levelIdx + 1];
  const pct = levelPct(levelIdx, levelXp);
  const need = Math.max(0, DAILY_TARGET - dailyXp);
  const tried = Object.keys(plays).length >= 2;
  const a = accPct(acc);
  const targets = [
    { k: "ar.t1", v: t("ar.of", { a: n(Math.min(gamesToday, 3)), b: n(3) }), d: gamesToday >= 3 },
    { k: "ar.t2", v: t("ar.of", { a: n(Math.min(dailyXp, 100)), b: n(100) }), d: dailyXp >= 100 },
    { k: "ar.t3", v: `${n(a)}%`, d: a >= ACCURACY_NEEDED },
    { k: "ar.t4", v: tried ? t("ar.done") : t("ar.notYet"), d: tried },
  ];
  const best = rows.reduce((m, r) => Math.max(m, Math.round((r.correct / r.total) * 100)), 0);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + (r.correct / r.total) * 100, 0) / rows.length) : 0;
  const totalXp = rows.reduce((s, r) => s + r.xp, 0);
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return d; });
  const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const week = days.map((d) => rows.filter((r) => dayKey(new Date(r.created_at)) === dayKey(d)).reduce((s, r) => s + r.xp, 0));

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-brand-dark p-7 text-white sm:p-9">
        <div className="max-w-md">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("ar.title")}</h1>
          <p className="mt-2 text-white/85">{t("ar.sub")}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold"><Flame size={16} /> {t("ar.streak", { n: n(streak) })}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold"><Clock size={16} /> {t("ar.resets")}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5 rounded-[22px] bg-white/10 p-5">
          <Ring pct={(dailyXp / DAILY_TARGET) * 100} size={124} stroke={12}><div className="text-center"><b className="text-3xl">{n(Math.min(dailyXp, DAILY_TARGET))}</b><div className="text-xs text-white/80">{t("ar.ofXp", { x: n(DAILY_TARGET) })}</div></div></Ring>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-white/80">{t("ar.dailyT")}</p>
            <h2 className="mb-0.5 mt-1.5 text-xl font-bold">{need > 0 ? t("ar.toGo", { x: n(need) }) : t("ar.reached")}</h2>
            <p className="text-sm text-white/85">{t("ar.played", { n: n(gamesToday) })}</p>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-8 rounded-2xl border border-line bg-white p-6">
        <div className="min-w-[320px] flex-[2]">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold text-ink">{t("ar.journey")}</h2><span className="text-sm text-muted">{t(`level.${levelIdx}`)} &middot; {n(levelXp)} / {n(lvl.goal)} {t("common.xp")}</span></div>
          <LevelPath idx={levelIdx} pct={pct} />
        </div>
        <div className="min-w-[260px] flex-1 rounded-2xl bg-brand-soft p-5">
          {nxt ? (
            <>
              <p className="text-sm font-bold text-brand-dark">{t("ar.toReach", { l: t(`level.${levelIdx + 1}`) })}</p>
              <p className="mb-3 mt-1.5 text-sm text-muted">{t("ar.earnMore", { x: n(lvl.goal - levelXp), a: n(ACCURACY_NEEDED) })}</p>
              <div className="flex flex-wrap gap-2">
                {[t(`lv.sent.${levelIdx + 1}`), t(`lv.gram.${levelIdx + 1}`), t("ar.timerChip", { n: n(nxt.timer) })].map((c) => <span key={c} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark">{c}</span>)}
              </div>
            </>
          ) : <p className="text-sm font-bold text-brand-dark">{t("ar.top")}</p>}
          <Link href="/arena/level-up" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">{t("ar.preview")}</Link>
        </div>
      </section>

      <section>
        <h2 className="mb-3.5 text-xl font-bold text-ink">{t("ar.choose")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {GAMES.map((g) => {
            const Icon = g.icon, locked = levelIdx < g.minLevel, p = plays[g.id] ?? 0, full = p >= g.limit;
            return (
              <div key={g.id} className={`flex flex-col gap-3.5 rounded-2xl border border-line p-5 ${locked ? "bg-canvas opacity-75" : "bg-white"}`}>
                <div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon size={22} /></span><span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{t(`skill.${g.skill}`)}</span></div>
                <div><h3 className="text-lg font-bold text-ink">{t(`gm.${g.id}`)}</h3><p className="mt-1 text-sm text-muted">{locked ? t("ar.unlocks", { l: t(`level.${g.minLevel}`) }) : t(`gm.${g.id}D`)}</p></div>
                {!locked && (
                  <>
                    <div className="flex items-center justify-between text-[13px]"><span className="text-muted">{t("ar.diff", { l: t(`level.${levelIdx}`) })}</span><span className="rounded-full bg-[#FFF1CC] px-2.5 py-1 text-xs font-semibold text-[#6B4700]">+{n(reward(g, levelIdx))} {t("common.xp")}</span></div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-muted">{t("ar.playsToday")}</span><b>{t("ar.of", { a: n(p), b: n(g.limit) })}</b></div>
                      <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-brand" style={{ width: `${(p / g.limit) * 100}%` }} /></div>
                      <p className="mt-1.5 text-xs text-muted">{t("ar.timerChip", { n: n(timerFor(g, levelIdx)) })}</p>
                    </div>
                  </>
                )}
                {locked ? <span className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-full bg-line text-sm font-semibold text-muted"><Lock size={16} /> {t("ar.locked")}</span>
                  : full ? <span className="mt-auto inline-flex h-11 items-center justify-center rounded-full bg-line text-sm font-semibold text-muted">{t("ar.limit")}</span>
                  : <Link href={`/arena/play/${g.id}`} className="mt-auto inline-flex h-11 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white hover:bg-brand-dark">{p ? t("ar.continue") : t("ar.play")}</Link>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-2 text-lg font-bold text-ink">{t("ar.targets")}</h2>
          {targets.map((x) => (
            <div key={x.k} className="flex items-center gap-3 border-t border-line py-3">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${x.d ? "bg-brand text-white" : "border-2 border-line"}`}>{x.d && <Check size={15} strokeWidth={3} />}</span>
              <span className="flex-1 text-sm">{t(x.k)}</span><b className="text-[13px] text-muted">{x.v}</b>
            </div>
          ))}
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold text-ink">{t("home.records")}</h2></div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[[t("ar.totalRounds"), n(rows.length)], [t("ar.best"), `${n(best)}%`], [t("ar.avgAcc"), `${n(avg)}%`], [t("ar.totalXp"), n(totalXp)]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-canvas p-3"><p className="text-muted">{l}</p><p className="text-xl font-bold text-ink">{v}</p></div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            {week.map((x, k) => (
              <div key={k} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-[64px] items-end"><i className={`block w-[22px] rounded-md ${x >= DAILY_TARGET ? "bg-brand" : "bg-[#CFC5EC]"}`} style={{ height: Math.max(4, Math.min(64, (x / DAILY_TARGET) * 64)) }} /></div>
                <span className="text-[11px] text-muted">{days[k].toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { weekday: "short" })}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="mb-3 text-lg font-bold text-ink">{t("ar.recent")}</h2>
        {rows.length === 0 ? <p className="text-sm text-muted">{t("ar.noRounds")}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted"><tr><th className="py-2 pr-3 font-medium">{t("ar.th.game")}</th><th className="py-2 pr-3 font-medium">{t("ar.th.level")}</th><th className="py-2 pr-3 font-medium">{t("ar.th.score")}</th><th className="py-2 pr-3 font-medium">{t("ar.th.xp")}</th><th className="py-2 font-medium">{t("ar.th.date")}</th></tr></thead>
              <tbody>
                {rows.slice(0, 8).map((r, k) => (
                  <tr key={k} className="border-t border-line">
                    <td className="py-2.5 pr-3 font-medium text-ink">{t(`gm.${r.game_id}`)}</td><td className="py-2.5 pr-3">{t(`level.${r.level_idx}`)}</td>
                    <td className="py-2.5 pr-3">{n(r.correct)} / {n(r.total)}</td><td className="py-2.5 pr-3">+{n(r.xp)}</td>
                    <td className="py-2.5 text-muted">{new Date(r.created_at).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { month: "short", day: "numeric" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
