"use client";
import { useRouter } from "next/navigation";
import StepShell from "@/components/onboarding/StepShell";
import OptionCard from "@/components/onboarding/OptionCard";
import { useI18n } from "@/components/i18n/LangProvider";
import { useOnboarding } from "@/store/onboardingStore";

// v = value saved in the database (always English), i = level index used for translations
const LEVELS = [{ v: "Beginner", i: 0 }, { v: "Elementary", i: 1 }, { v: "Intermediate", i: 2 }, { v: "Advanced", i: 4 }];

export default function Step1() {
  const router = useRouter();
  const { t } = useI18n();
  const { level, confidence, set } = useOnboarding();
  return (
    <StepShell title={t("ob.s1.title")} subtitle={t("ob.s1.sub")} canContinue={Boolean(level && confidence)} onContinue={() => router.push("/onboarding/step-2-goals")}>
      <div role="radiogroup" aria-label={t("ob.l.a")} className="space-y-2.5">
        {LEVELS.map((l) => <OptionCard key={l.v} title={t(`level.${l.i}`)} desc={t(`ob.l.${l.i}`)} selected={level === l.v} onClick={() => set({ level: l.v })} />)}
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold text-ink">{t("ob.conf.q")}</p>
        <div role="radiogroup" aria-label={t("ob.conf.a")} className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((c) => (
            <button key={c} type="button" role="radio" aria-checked={confidence === c} onClick={() => set({ confidence: c })}
              className={`rounded-xl border px-1.5 py-3 text-xs font-medium leading-tight transition ${confidence === c ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand/50"}`}>{t(`ob.conf.${c}`)}</button>
          ))}
        </div>
      </div>
    </StepShell>
  );
}
