import Link from "next/link";
import type { Post, Project, Service, Testimonial } from "@/types";
import { PostCard, ProjectCard, TestimonialCard } from "./Cards";
import { wrap } from "./PageHeader";

function Head({ title, href, label }: { title: string; href?: string; label?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      {href && label && <Link href={href} className="text-accent hover:underline">{label}</Link>}
    </div>
  );
}

export function FeaturedProjects({ projects, title, all, more }: { projects: Project[]; title: string; all: string; more: string }) {
  if (!projects.length) return null;
  return (
    <section className={`${wrap} mt-24`}>
      <Head title={title} href="/projects" label={all} />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{projects.slice(0, 3).map((p) => <ProjectCard key={p.id} p={p} more={more} />)}</div>
    </section>
  );
}

// Technologies are collected from the published services, so this list never needs separate upkeep.
export function TechStack({ services, title }: { services: Service[]; title: string }) {
  const techs = [...new Set(services.flatMap((s) => s.technologies ?? []))].slice(0, 30);
  if (!techs.length) return null;
  return (
    <section className={`${wrap} mt-24`}>
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      <ul className="mt-6 flex flex-wrap gap-2">{techs.map((t) => <li key={t} className="rounded-full border border-line/30 bg-surface px-4 py-1.5 text-sm">{t}</li>)}</ul>
    </section>
  );
}

export function Testimonials({ items, title }: { items: Testimonial[]; title: string }) {
  if (!items.length) return null;
  return (
    <section className={`${wrap} mt-24`}>
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.slice(0, 6).map((t) => <TestimonialCard key={t.id} t={t} />)}</div>
    </section>
  );
}

export function LatestPosts({ posts, title, all, more, lang }: { posts: Post[]; title: string; all: string; more: string; lang: string }) {
  if (!posts.length) return null;
  return (
    <section className={`${wrap} mt-24`}>
      <Head title={title} href="/blog" label={all} />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{posts.slice(0, 3).map((p) => <PostCard key={p.id} p={p} more={more} lang={lang} />)}</div>
    </section>
  );
}
