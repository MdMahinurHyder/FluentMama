"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { D } from "@/lib/i18n";

export type Lang = "en" | "bn";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => {
    try { const s = localStorage.getItem("fm_lang"); if (s === "bn" || s === "en") set(s); } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l: Lang) => { set(l); try { localStorage.setItem("fm_lang", l); } catch {} }, []);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
// t(key, vars) translates; n(value) shows numbers with Bangla digits when Bangla is on.
export function useI18n() {
  const { lang, setLang } = useLang();
  const t = useCallback((k: string, v?: Record<string, string | number>) => {
    const e = D[k];
    let s = e ? e[lang === "bn" ? 1 : 0] : k;
    if (v) for (const x in v) s = s.split(`{${x}}`).join(String(v[x]));
    return s;
  }, [lang]);
  const n = useCallback((x: number | string) => {
    const s = typeof x === "number" ? x.toLocaleString("en-US") : x;
    return lang === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[+d]) : s;
  }, [lang]);
  return { t, n, lang, setLang };
}

export function LangToggle({ dark }: { dark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const base = "h-8 rounded-full px-3 text-xs font-bold transition";
  return (
    <div role="group" aria-label={t("lang.label")} className={`inline-flex items-center gap-0.5 rounded-full p-0.5 ${dark ? "bg-white/15" : "bg-brand-soft"}`}>
      {(["en", "bn"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}
          className={`${base} ${lang === l ? "bg-brand text-white" : dark ? "text-white" : "text-brand-dark hover:bg-white"}`}>
          {l === "en" ? "EN" : "বাংলা"}
        </button>
      ))}
    </div>
  );
}
