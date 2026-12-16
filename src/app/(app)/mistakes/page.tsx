"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useI18n } from "@/components/i18n/LangProvider";
import { topicLabel } from "@/lib/mistakes";
import { supabase } from "@/lib/supabase";

type Row = { id: string; source: "arena" | "coach"; topic: string; wrong_text: string; correct_text: string; reason_en: string; reason_bn: string; created_at: string; count?: number; last_seen?: string };
type Group = Row & { total: number; ids: string[]; when: string };
const keyOf = (r: Row) => `${r.source}|${r.wrong_text.trim().toLowerCase()}|${r.correct_text.trim().toLowerCase()}`;

export default function MistakesPage() {
  const { t, n, lang } = useI18n();
  const [rows, setRows] = useState<Row[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [src, setSrc] = useState<"all" | "arena" | "coach">("all");

  useEffect(() => {
    supabase.from("mistakes").select("*").order("created_at", { ascending: false }).limit(500).then(({ data, error }) => { setRows((data as Row[]) ?? []); setError(!!error); setLoaded(true); });
  }, []);

  // One card per distinct mistake. A repeated mistake shows "Made N times" instead of many copies.
  const groups: Group[] = useMemo(() => {
    const m = new Map<string, Group>();
    for (const r of rows.filter((x) => src === "all" || x.source === src)) {
      const when = r.last_seen ?? r.created_at, k = keyOf(r), g = m.get(k);
      if (g) { g.total += r.count ?? 1; g.ids.push(r.id); if (when > g.when) g.when = when; }
      else m.set(k, { ...r, total: r.count ?? 1, ids: [r.id], when });
    }
    return [...m.values()].sort((a, b) => (a.when < b.when ? 1 : -1));
  }, [rows, src]);
  const byTopic = useMemo(() => {
    const c: Record<string, number> = {};
    groups.forEach((g) => { c[g.topic] = (c[g.topic] ?? 0) + g.total; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [groups]);
  const max = byTopic[0]?.[1] ?? 1;

  async function remove(g: Group) {
    setRows((x) => x.filter((r) => !g.ids.includes(r.id)));
    await supabase.from("mistakes").delete().in("id", g.ids);
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight text-ink">{t("ms.title")}</h1><p className="mt-1.5 max-w-xl text-muted">{t("ms.sub")}</p></div>

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label={t("ms.filter")} className="flex gap-2">
          {(["all", "arena", "coach"] as const).map((s) => (
            <button key={s} aria-pressed={src === s} onClick={() => setSrc(s)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${src === s ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>{s === "all" ? t("common.all") : t(`ms.src.${s}`)}</button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Link href="/arena" className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">{t("ms.practise")}</Link>
          <Link href="/coach" className="inline-flex h-10 items-center rounded-full bg-brand-soft px-5 text-sm font-semibold text-brand-dark">{t("ms.askCoach")}</Link>
        </div>
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{t("ms.loadErr")}</p>}

      {loaded && groups.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">{t("ms.empty")}</p>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[320px_1fr]">
          <div className="space-y-5">
            <section className="rounded-2xl bg-brand-dark p-6 text-white">
              <p className="text-sm text-white/80">{t("ms.total")}</p><p className="text-4xl font-bold">{n(groups.length)}</p>
              {byTopic[0] && <p className="mt-3 text-sm text-white/90">{t("ms.tip", { t: topicLabel(t, byTopic[0][0]) })}</p>}
            </section>
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="mb-3 text-lg font-bold text-ink">{t("ms.byTopic")}</h2>
              <div className="space-y-3">
                {byTopic.map(([topic, c]) => (
                  <div key={topic}>
                    <div className="mb-1 flex justify-between text-sm"><span>{topicLabel(t, topic)}</span><b>{n(c)}</b></div>
                    <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-[#D9663B]" style={{ width: `${(c / max) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <ul className="space-y-4">
            {groups.map((g) => (
              <li key={g.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{topicLabel(t, g.topic)}</span>
                  <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">{t(`ms.src.${g.source}`)}</span>
                  {g.total > 1 && <span className="rounded-full bg-[#FFF1CC] px-2.5 py-1 text-xs font-semibold text-[#6B4700]">{t("ms.times", { n: n(g.total) })}</span>}
                  <span className="ml-auto text-xs text-muted">{new Date(g.when).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { month: "short", day: "numeric" })}</span>
                  <button onClick={() => remove(g)} aria-label={t("ms.delete")} className="text-muted hover:text-[#C23A3A]"><Trash2 size={16} /></button>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#FDECEC] p-3"><p className="text-xs font-semibold text-[#7A1F1F]">{t("ms.wrong")}</p><p className="mt-0.5 font-semibold text-ink line-through decoration-[#C23A3A]/60">{g.wrong_text}</p></div>
                  <div className="rounded-xl bg-[#E6F5EC] p-3"><p className="text-xs font-semibold text-[#14532D]">{t("ms.right")}</p><p className="mt-0.5 font-semibold text-ink">{g.correct_text}</p></div>
                </div>
                <div className="mt-3 rounded-xl bg-brand-soft p-3 text-sm text-brand-dark"><p className="text-xs font-bold">{t("ms.why")}</p><p className="mt-0.5">{lang === "bn" && g.reason_bn ? g.reason_bn : g.reason_en}</p></div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
