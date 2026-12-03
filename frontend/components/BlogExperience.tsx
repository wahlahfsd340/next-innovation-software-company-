"use client";

import { Fragment, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import type { Post } from "@/types";
import { formatDate } from "@/lib/seo";
import { blogShowcase, type BlogArtworkKind } from "@/lib/blog-showcase";
import { useInfinitePublicList } from "@/hooks/useInfinitePublicList";
import { Img } from "./Img";
import { useGsapReveal } from "@/hooks/useGsapReveal";

type Pagination = { hasNextPage: boolean; total: number };
type BlogExperienceProps = { posts: Post[]; pagination?: Pagination; lang: string; activeCategory?: string };
type BlogEntry = { post: Post; readMinutes: number; artwork: BlogArtworkKind };
const artworkKinds: BlogArtworkKind[] = ["automation", "healthcare", "network", "growth", "global", "mobile", "security", "commerce", "performance", "manufacturing", "guide", "engineering"];

function getReadMinutes(post: Post, index: number) {
  const showcase = blogShowcase.find((entry) => entry.post.slug === post.slug);
  if (showcase) return showcase.readMinutes;
  const body = Array.isArray(post.body) ? post.body : [];
  const text = `${post.excerpt} ${body.map((block) => {
    if (block.type === "richText") return block.data.html.replace(/<[^>]*>/g, " ");
    if (block.type === "heading") return block.data.text;
    return "";
  }).join(" ")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return words ? Math.max(3, Math.ceil(words / 200)) : 5 + (index % 3);
}

export function BlogArtwork({ kind, className = "" }: { kind: BlogArtworkKind; className?: string }) {
  return (
    <div className={`blog-artwork blog-artwork--${kind} ${className}`} aria-hidden="true">
      <div className="blog-artwork-glow" />
      <div className="blog-artwork-orbit" />
      <div className="blog-artwork-window blog-artwork-window--side">
        <div className="blog-artwork-window-bar"><i /><i /><i /><span /></div>
        <div className="blog-artwork-lines"><i /><i /><i /></div>
        <div className="blog-artwork-mini-chart"><i /><i /><i /><i /><i /></div>
      </div>
      <div className="blog-artwork-window blog-artwork-window--main">
        <div className="blog-artwork-window-bar"><i /><i /><i /><span /></div>
        <div className="blog-artwork-dashboard">
          <div className="blog-artwork-metric"><small>PROCESS STATUS</small><strong>IN SYNC</strong><i /></div>
          <div className="blog-artwork-chart"><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="blog-artwork-donut"><span /></div>
          <div className="blog-artwork-bars"><i /><i /><i /><i /></div>
        </div>
      </div>
      <div className="blog-artwork-spark blog-artwork-spark--one" />
      <div className="blog-artwork-spark blog-artwork-spark--two" />
    </div>
  );
}

function BlogCard({ entry, lang, side }: { entry: BlogEntry; lang: string; side: "left" | "right" }) {
  const { post, readMinutes, artwork } = entry;
  return (
    <article className={`blog-card blog-card--${side}`} data-blog-reveal>
      <Link href={`/blog/${post.slug}`} className="blog-card-link">
        {post.coverImage
          ? <Img media={post.coverImage} className="blog-card-image" />
          : <BlogArtwork kind={artwork} className="blog-card-image" />}
        <div className="blog-card-content">
          <div className="blog-card-meta">
            {post.category && <span className="blog-category">{post.category}</span>}
            {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>}
            <span className="blog-read-time"><Clock3 size={12} aria-hidden="true" />{readMinutes} min read</span>
          </div>
          <h2>{post.title}</h2>
          <p className="blog-card-excerpt">{post.excerpt}</p>
          <span className="blog-card-cta">Read article <ArrowRight size={15} aria-hidden="true" /></span>
        </div>
      </Link>
    </article>
  );
}

export function BlogExperience({ posts, pagination, lang, activeCategory }: BlogExperienceProps) {
  const feed = useInfinitePublicList<Post>({
    resource: "posts",
    initialItems: posts,
    initialHasNextPage: pagination?.hasNextPage ?? false,
    category: activeCategory,
  });
  const entries = useMemo<BlogEntry[]>(() => feed.items.length
    ? feed.items.map((post, index) => ({
      post,
      readMinutes: getReadMinutes(post, index),
      artwork: blogShowcase.find((story) => story.post.slug === post.slug)?.artwork ?? artworkKinds[index % artworkKinds.length],
    }))
    : blogShowcase,
  [feed.items]);
  const categories = useMemo(() => [...new Set(entries.map(({ post }) => post.category).filter(Boolean))].sort(), [entries]);
  const visibleEntries = useMemo(() => activeCategory ? entries.filter(({ post }) => post.category === activeCategory) : entries, [activeCategory, entries]);
  useGsapReveal(".blog-page", "[data-blog-reveal]", `${activeCategory ?? "all"}:${visibleEntries.length}`);

  return (
    <div className="blog-page">
      <section className="blog-hero">
        <div className="blog-hero-content" data-blog-reveal>
          <p className="blog-eyebrow"><span>[</span> NEXT INNOVATIONS BLOG <span>]</span></p>
          <h1>Engineering Notes<br /><span>for the Real World</span></h1>
          <p className="blog-hero-intro">Clear, practical perspectives on software, AI and digital products—from the people who build them.</p>
        </div>
      </section>
      <section className="blog-listing" aria-label="Engineering articles">
        <div className="blog-container">
          {categories.length > 1 && (
            <nav aria-label="Filter articles by topic" className="blog-topic-nav">
              <Link href="/blog" className={`blog-topic-link${!activeCategory ? " is-active" : ""}`} aria-current={!activeCategory ? "page" : undefined}>All notes</Link>
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/blog?category=${encodeURIComponent(category)}`}
                  className={`blog-topic-link${activeCategory === category ? " is-active" : ""}`}
                  aria-current={activeCategory === category ? "page" : undefined}
                >
                  {category}
                </Link>
              ))}
            </nav>
          )}
          {visibleEntries.length
            ? <div className="blog-grid">{visibleEntries.map((entry, index) => {
              const startsLeft = index % 2 === 0;
              const wideStart = startsLeft ? 46.5 : 53.5;
              const wideEnd = startsLeft ? 53.5 : 46.5;
              const mobileStart = startsLeft ? 93 : 7;
              const mobileEnd = startsLeft ? 7 : 93;
              return (
                <Fragment key={entry.post.id}>
                  <BlogCard entry={entry} lang={lang} side={startsLeft ? "left" : "right"} />
                  {index < visibleEntries.length - 1 && (
                    <span className={`blog-timeline-connector${startsLeft ? " to-right" : " to-left"}`} data-blog-reveal aria-hidden="true">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path className="blog-timeline-path--wide" d={`M ${wideStart} 0 L ${wideEnd} 100`} />
                        <path className="blog-timeline-path--mobile" d={`M ${mobileStart} 0 L ${mobileEnd} 100`} />
                        <circle className="blog-timeline-dot--wide" cx={wideStart} cy="0" r=".7" />
                        <circle className="blog-timeline-dot--wide" cx={wideEnd} cy="100" r=".7" />
                        <circle className="blog-timeline-dot--mobile" cx={mobileStart} cy="0" r=".7" />
                        <circle className="blog-timeline-dot--mobile" cx={mobileEnd} cy="100" r=".7" />
                      </svg>
                    </span>
                  )}
                </Fragment>
              );
            })}</div>
            : <p className="blog-empty">No articles have been published in this topic yet.</p>}
          {visibleEntries.length > 0 && <div ref={feed.sentinelRef} className="h-px" aria-hidden="true" />}
          {feed.loading && <div role="status" aria-label="Loading more articles" className="mt-5 grid gap-4 md:grid-cols-2">
            {[0, 1].map((item) => <div key={item} className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/5" />)}
          </div>}
          {feed.error && <p role="alert" className="blog-empty mt-5">{feed.error} <button type="button" className="text-cyan-300 underline underline-offset-4" onClick={() => void feed.loadNextPage()}>Try again</button></p>}
          {feed.hasNextPage && <div className="mt-5 text-center"><button type="button" className="blog-topic-link" disabled={feed.loading} onClick={() => void feed.loadNextPage()}>{feed.loading ? "Loading…" : "Load more articles"}</button></div>}
        </div>
      </section>
    </div>
  );
}
