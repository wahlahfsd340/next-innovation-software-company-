import "./globals.css";
import "flag-icons/css/flag-icons.min.css";
import type { Metadata } from "next";
import { Sora, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import { getLang, getSettings } from "@/lib/api";
import { langMeta } from "@/lib/i18n";

const display = Sora({ subsets: ["latin"], variable: "--font-display" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: s.siteName, template: `%s | ${s.siteName}` }, description: s.footerDescription, metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    icons: { icon: "/favicon.png" }, openGraph: { siteName: s.siteName, type: "website" },
  };
}
// Runs before paint so the saved theme never flashes.
const themeInit = `try{var t=localStorage.getItem('ni-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={langMeta(lang).dir} suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body><Providers lang={lang}>{children}</Providers></body>
    </html>
  );
}
