import type { Metadata } from "next";
import type { Media, Seo } from "@/types";

// Per-page metadata: the editor's SEO fields win, then sensible fallbacks. The site name suffix comes from the root layout title template.
export function pageMeta(seo: Seo | undefined, title: string, description?: string, image?: Media): Metadata {
  const t = seo?.title || title, d = seo?.description || description;
  return {
    title: t, description: d,
    ...(seo?.canonicalUrl && { alternates: { canonical: seo.canonicalUrl } }),
    ...(seo?.noIndex && { robots: { index: false, follow: false } }),
    openGraph: { title: t, description: d, ...(image && { images: [{ url: image.url, alt: image.alt }] }) },
  };
}
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
// JSON-LD must not be able to close the script tag.
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
export const formatDate = (iso: string | undefined, lang: string) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(new Date(iso)) : "");
