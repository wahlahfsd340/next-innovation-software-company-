"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dict, langMeta, type Lang } from "@/lib/i18n";

type Theme = "light" | "dark";
type Ctx = { theme: Theme; toggleTheme: () => void; lang: Lang; setLang: (l: Lang) => void; t: Record<string, string> };
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error("Providers missing"); return c; };

export function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark"), []);
  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("ni-theme", next); } catch {}
    setTheme(next);
  };
  const setLang = (l: Lang) => {
    document.cookie = `ni-lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh(); // server re-renders with new lang cookie, API gets ?lang=
  };
  return <AppCtx.Provider value={{ theme, toggleTheme, lang, setLang, t: dict(lang) }}>{children}</AppCtx.Provider>;
}
export { langMeta };
