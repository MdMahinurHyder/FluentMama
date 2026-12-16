"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { routeAfterAuth } from "@/lib/auth";
import { useI18n } from "@/components/i18n/LangProvider";

export default function AuthCallback() {
  const router = useRouter();
  const { t } = useI18n();
  useEffect(() => { supabase.auth.getSession().then(() => routeAfterAuth(router)); }, [router]);
  return <p className="p-10 text-center text-sm text-muted">{t("auth.signingIn")}</p>;
}
