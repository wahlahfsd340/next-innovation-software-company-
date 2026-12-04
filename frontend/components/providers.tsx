"use client";
import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dict, langMeta, type Lang } from "@/lib/i18n";

type Theme = "light";
type Ctx = { theme: Theme; toggleTheme: () => void; lang: Lang; setLang: (l: Lang) => void; t: Record<string, string> };
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error("Providers missing"); return c; };

export function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  const router = useRouter();
  const theme: Theme = "light";
  const toggleTheme = () => {
    document.documentElement.dataset.theme = "light";
    try { localStorage.setItem("ni-theme", "light"); } catch {}
  };
  const setLang = (l: Lang) => {
    document.cookie = `ni-lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh(); // server re-renders with new lang cookie, API gets ?lang=
  };
  return <AppCtx.Provider value={{ theme, toggleTheme, lang, setLang, t: dict(lang) }}>{children}</AppCtx.Provider>;
}
export { langMeta };
