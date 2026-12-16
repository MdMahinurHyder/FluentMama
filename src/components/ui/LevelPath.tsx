"use client";
import { Check, Lock } from "lucide-react";
import { LEVELS } from "@/lib/arena";
import { useI18n } from "@/components/i18n/LangProvider";

export default function LevelPath({ idx, pct, dark }: { idx: number; pct: number; dark?: boolean }) {
  const { t } = useI18n();
  const fill = Math.min(100, ((idx + pct / 100) / (LEVELS.length - 1)) * 100);
  return (
    <div className="relative">
      <div className={`absolute left-[10%] right-[10%] top-[18px] h-1 rounded-full ${dark ? "bg-white/25" : "bg-line"}`}>
        <div className={`h-full rounded-full ${dark ? "bg-sun" : "bg-brand"}`} style={{ width: `${fill}%` }} />
      </div>
      <ol className="relative flex">
        {LEVELS.map((l, i) => {
          const done = i < idx, cur = i === idx;
          return (
            <li key={l.id} className="flex-1 text-center" aria-current={cur ? "step" : undefined}>
              <span className={`mx-auto mb-2 flex items-center justify-center rounded-full ${cur ? "h-10 w-10 bg-sun text-ink ring-4 ring-sun/35" : "h-[34px] w-[34px]"} ${
                done ? (dark ? "bg-white text-brand-dark" : "bg-brand text-white") : !cur ? (dark ? "border-2 border-white/30 bg-brand-dark/60 text-white/70" : "border-2 border-line bg-white text-muted") : ""}`}>
                {done ? <Check size={16} strokeWidth={3} /> : !cur ? <Lock size={14} /> : null}
              </span>
              <span className={`text-[13px] ${cur ? "font-bold" : "font-medium"} ${dark ? (cur || done ? "text-white" : "text-white/70") : cur ? "text-ink" : "text-muted"}`}>{t(`level.${i}`)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
