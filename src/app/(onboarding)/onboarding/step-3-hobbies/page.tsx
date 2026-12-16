"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Camera, Dumbbell, Film, Gamepad2, Laptop, Music, Palette, Plane, Trophy, TreePine, UtensilsCrossed } from "lucide-react";
import StepShell from "@/components/onboarding/StepShell";
import { useI18n } from "@/components/i18n/LangProvider";
import { useOnboarding } from "@/store/onboardingStore";
import { supabase } from "@/lib/supabase";

// v = English value saved in the database
const HOBBIES = [
  { v: "Cricket & sports", i: Trophy }, { v: "Music", i: Music }, { v: "Movies & series", i: Film }, { v: "Gaming", i: Gamepad2 },
  { v: "Travel", i: Plane }, { v: "Cooking", i: UtensilsCrossed }, { v: "Reading", i: BookOpen }, { v: "Technology", i: Laptop },
  { v: "Art & design", i: Palette }, { v: "Photography", i: Camera }, { v: "Fitness", i: Dumbbell }, { v: "Nature", i: TreePine },
];

export default function Step3() {
  const router = useRouter();
  const { t } = useI18n();
  const { level, confidence, goal, minutes, hobbies, toggleHobby } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function finish() {
    setError(""); setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return router.push("/login"); }
    const { error } = await supabase.from("profiles").upsert({
      id: user.id, email: user.email, full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
      english_level: level, speaking_confidence: confidence, goal, daily_minutes: minutes, hobbies, onboarding_completed: true,
    });
    if (error) { setLoading(false); return setError(error.message); }
    router.push("/dashboard");
  }

  return (
    <StepShell title={t("ob.s3.title")} subtitle={t("ob.s3.sub")} backHref="/onboarding/step-2-goals" canContinue={hobbies.length > 0} onContinue={finish} continueLabel={t("ob.finish")} loading={loading} error={error}>
      <div role="group" aria-label={t("ob.hobbies")} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {HOBBIES.map(({ v, i: Icon }, k) => {
          const on = hobbies.includes(v);
          return (
            <button key={v} type="button" aria-pressed={on} onClick={() => toggleHobby(v)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3.5 text-left text-sm font-medium transition ${on ? "border-brand bg-brand-soft text-brand-dark ring-2 ring-brand/30" : "border-line bg-white text-ink hover:border-brand/50"}`}>
              <Icon size={18} className={on ? "text-brand" : "text-muted"} />{t(`hob.${k}`)}
            </button>
          );
        })}
      </div>
    </StepShell>
  );
}
