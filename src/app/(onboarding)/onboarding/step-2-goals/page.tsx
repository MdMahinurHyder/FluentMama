"use client";
import { useRouter } from "next/navigation";
import StepShell from "@/components/onboarding/StepShell";
import OptionCard from "@/components/onboarding/OptionCard";
import { useI18n } from "@/components/i18n/LangProvider";
import { useOnboarding } from "@/store/onboardingStore";

const GOALS = ["Job interviews", "IELTS or study abroad", "Daily conversation", "Travel"];
const TIMES = [10, 20, 40, 60];

export default function Step2() {
  const router = useRouter();
  const { t } = useI18n();
  const { goal, minutes, set } = useOnboarding();
  return (
    <StepShell title={t("ob.s2.title")} subtitle={t("ob.s2.sub")} backHref="/onboarding/step-1-level" canContinue={Boolean(goal && minutes)} onContinue={() => router.push("/onboarding/step-3-hobbies")}>
      <div>
        <p className="mb-3 text-sm font-semibold text-ink">{t("ob.goal")}</p>
        <div role="radiogroup" aria-label={t("ob.goal")} className="space-y-2.5">
          {GOALS.map((g, i) => <OptionCard key={g} title={t(`g.${i}`)} desc={t(`g.${i}d`)} selected={goal === g} onClick={() => set({ goal: g })} />)}
        </div>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold text-ink">{t("ob.time")}</p>
        <div role="radiogroup" aria-label={t("ob.time")} className="grid gap-2.5 sm:grid-cols-2">
          {TIMES.map((m) => <OptionCard key={m} title={t(`tm.${m}`)} desc={t(`tm.${m}d`)} selected={minutes === m} onClick={() => set({ minutes: m })} />)}
        </div>
      </div>
    </StepShell>
  );
}
