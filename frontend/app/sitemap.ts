export const dynamic = "force-dynamic";
import type { MetadataRoute } from "next";
import { getPages, getPosts, getProjects, getServices } from "@/lib/api";
import { siteUrl } from "@/lib/seo";

// Built from published content only. If the API is down the static routes are still returned.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const safe = async <T,>(p: Promise<T[]>): Promise<T[]> => { try { return await p; } catch { return []; } };
  const [pages, services, projects, posts] = await Promise.all([safe(getPages()), safe(getServices()), safe(getProjects()), safe(getPosts(100))]);
  const fixed = ["", "/about", "/services", "/projects", "/industries", "/blog", "/contact"].map((p) => ({ url: `${base}${p}` }));
  const dyn = (prefix: string, rows: { slug: string; updatedAt?: string; seo?: { noIndex?: boolean } }[]) =>
    rows.filter((r) => !r.seo?.noIndex).map((r) => ({ url: `${base}${prefix}/${r.slug}`, ...(r.updatedAt && { lastModified: new Date(r.updatedAt) }) }));
  const cms = pages.filter((p) => !["home", "about"].includes(p.slug));
  return [...fixed, ...dyn("", cms), ...dyn("/services", services), ...dyn("/projects", projects), ...dyn("/blog", posts)];
}
