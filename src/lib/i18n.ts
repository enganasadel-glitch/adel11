import { useCallback } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Lang = "ar" | "en" | "fr";
export type L3 = { ar: string; en: string; fr?: string };

export const LANGS: { code: Lang; label: string; short: string; dir: "rtl" | "ltr" }[] = [
  { code: "ar", label: "العربية", short: "ع", dir: "rtl" },
  { code: "en", label: "English", short: "EN", dir: "ltr" },
  { code: "fr", label: "Français", short: "FR", dir: "ltr" },
];

interface LangState {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: "ar", setLang: (lang) => set({ lang }) }), {
    name: "fr911-lang",
    skipHydration: true,
  }),
);

export function pick(lang: Lang, v: L3): string {
  if (lang === "ar") return v.ar;
  if (lang === "fr") return v.fr ?? v.en;
  return v.en;
}

export type TFn = (a: string | L3, en?: string, fr?: string) => string;

/** Inline trilingual strings: t("عربي", "English", "Français") or t({ar, en, fr}). */
export function useT(): TFn {
  const lang = useLangStore((s) => s.lang);
  return useCallback(
    (a: string | L3, en?: string, fr?: string) =>
      typeof a === "string" ? pick(lang, { ar: a, en: en ?? a, fr }) : pick(lang, a),
    [lang],
  );
}

export function useLang() {
  const lang = useLangStore((s) => s.lang);
  const dir = lang === "ar" ? "rtl" : "ltr";
  const locale = lang === "ar" ? "ar-JO" : lang === "fr" ? "fr-FR" : "en-GB";
  return { lang, dir, locale } as const;
}
