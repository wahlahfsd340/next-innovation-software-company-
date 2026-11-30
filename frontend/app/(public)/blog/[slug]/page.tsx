import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Img } from "@/components/Img";
import { wrap } from "@/components/PageHeader";
import { PostCard } from "@/components/Cards";
import { BlogArtwork } from "@/components/BlogExperience";
import { Prose } from "@/components/Prose";
import { CtaSection } from "@/components/Sections";
import { ApiError, getLang, getPost, getPosts, getSettings } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { formatDate, jsonLd, pageMeta, siteUrl } from "@/lib/seo";
import { blogShowcase, getArtworkForPost, getShowcasePost } from "@/lib/blog-showcase";

type Props = { params: Promise<{ slug: string }> };
async function resolvePost(slug: string) {
  try {
    return await getPost(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      const showcasePost = getShowcasePost(slug);
      if (showcasePost) return showcasePost;
      notFound();
    }
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await resolvePost((await params).slug);
  return { ...pageMeta(p.seo, p.title, p.excerpt, p.coverImage), openGraph: { title: p.seo?.title || p.title, description: p.seo?.description || p.excerpt, type: "article", ...(p.publishedAt && { publishedTime: p.publishedAt }), ...(p.coverImage && { images: [{ url: p.coverImage.url }] }) } };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [p, all, settings, lang] = await Promise.all([resolvePost(slug), getPosts(7), getSettings(), getLang()]);
  const t = dict(lang);
  const more = (all.length ? all : blogShowcase.map((story) => story.post)).filter((x) => x.slug !== p.slug).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.excerpt, datePublished: p.publishedAt, dateModified: p.updatedAt ?? p.publishedAt, ...(p.author && { author: { "@type": "Person", name: p.author } }), ...(p.coverImage && { image: p.coverImage.url }), mainEntityOfPage: `${siteUrl()}/blog/${p.slug}`, publisher: { "@type": "Organization", name: settings.siteName } };
  return (<>
    <article className={`blog-article ${wrap} max-w-4xl py-12 md:py-16`}>
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted"><Link href="/blog" className="hover:text-ink">{t.blog}</Link><span className="px-2">/</span><span>{p.category}</span></nav>
      <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl">{p.title}</h1>
      <p className="mt-4 text-muted">{[p.author && `${t.by} ${p.author}`, formatDate(p.publishedAt, lang), p.category].filter(Boolean).join(" | ")}</p>
      {p.coverImage
        ? <Img media={p.coverImage} eager className="blog-detail-cover mt-8 w-full rounded-card border border-line/20" />
        : <BlogArtwork kind={getArtworkForPost(p.slug)} className="blog-detail-cover mt-8 w-full overflow-hidden rounded-card border border-line/20" />}
      <div className="blog-article-body mt-10"><Prose blocks={p.body} narrow /></div>
      {p.tags.length > 0 && <ul className="mt-10 flex flex-wrap gap-2">{p.tags.map((x) => <li key={x} className="rounded-full border border-line/30 px-3 py-1 text-sm text-muted">{x}</li>)}</ul>}
    </article>
    {more.length > 0 && <section className={`${wrap} pb-14`}><h2 className="font-display text-2xl font-semibold">{t.latestPosts}</h2><div className="mt-5 grid gap-5 md:grid-cols-3">{more.map((x) => <PostCard key={x.id} p={x} more={t.readMore} lang={lang} />)}</div></section>}
    <CtaSection settings={settings} title={t.discuss} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
  </>);
}
