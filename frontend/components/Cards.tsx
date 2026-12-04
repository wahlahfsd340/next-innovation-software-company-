import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { Post, Project, Service, TeamMember, Testimonial } from "@/types";
import { formatDate } from "@/lib/seo";
import { Img } from "./Img";

const card = "group flex flex-col overflow-hidden rounded-card border border-line/25 bg-surface transition hover:border-accent/60";

export function ServiceCard({
  s, more, revealDetails = false, featuresLabel, technologiesLabel,
}: {
  s: Service;
  more: string;
  revealDetails?: boolean;
  featuresLabel?: string;
  technologiesLabel?: string;
}) {
  return (
    <Link href={`/services/${s.slug}`} className={revealDetails ? "service-card-expand" : "group rounded-card border border-line/25 bg-surface p-6 transition hover:border-accent/60"}>
      <p className="text-sm text-muted">{s.category.title}</p>
      <h3 className="mt-2 font-display text-xl font-semibold">{s.title}</h3>
      <p className="mt-2 text-muted">{s.excerpt}</p>
      {revealDetails && (Boolean(s.features?.length) || Boolean(s.technologies?.length)) && (
        <div className="service-card-reveal">
          <div className="service-card-reveal-content">
            {Boolean(s.features?.length) && (
              <>
                {featuresLabel && <p className="service-card-detail-label">{featuresLabel}</p>}
                <ul className="service-card-feature-list" aria-label={featuresLabel}>
                  {s.features?.map((feature) => <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>)}
                </ul>
              </>
            )}
            {Boolean(s.technologies?.length) && (
              <>
                {technologiesLabel && <p className="service-card-detail-label service-card-tech-label">{technologiesLabel}</p>}
                <ul className="service-card-tech-list" aria-label={technologiesLabel}>
                  {s.technologies?.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
      <span className="service-card-more">{more}<ArrowRight size={15} aria-hidden="true" /></span>
    </Link>
  );
}

export function ProjectCard({ p, more }: { p: Project; more: string }) {
  return (
    <Link href={`/projects/${p.slug}`} className={card}>
      {p.coverImage ? <Img media={p.coverImage} className="aspect-[16/10] w-full object-cover" /> : <div aria-hidden className="aspect-[16/10] w-full bg-gradient-to-br from-primary/20 to-accent/20" />}
      <div className="flex flex-1 flex-col p-6">
        {p.industry && <p className="text-sm text-muted">{p.industry}</p>}
        <h3 className="mt-1 font-display text-xl font-semibold">{p.title}</h3>
        <p className="mt-2 line-clamp-3 text-muted">{p.summary}</p>
        <span className="mt-auto pt-4 text-sm text-accent">{more}</span>
      </div>
    </Link>
  );
}

export function PostCard({ p, more, lang }: { p: Post; more: string; lang: string }) {
  return (
    <Link href={`/blog/${p.slug}`} className={card}>
      {p.coverImage ? <Img media={p.coverImage} className="aspect-[16/9] w-full object-cover" /> : <div aria-hidden className="aspect-[16/9] w-full bg-gradient-to-br from-accent/20 to-primary/20" />}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm text-muted">{[p.category, formatDate(p.publishedAt, lang)].filter(Boolean).join(" | ")}</p>
        <h3 className="mt-1 font-display text-xl font-semibold">{p.title}</h3>
        <p className="mt-2 line-clamp-3 text-muted">{p.excerpt}</p>
        <span className="mt-auto pt-4 text-sm text-accent">{more}</span>
      </div>
    </Link>
  );
}

export function TeamCard({ m }: { m: TeamMember }) {
  return (
    <li className="rounded-card border border-line/25 bg-surface p-5">
      {m.portrait ? <Img media={m.portrait} className="mb-4 aspect-square w-full rounded-xl object-cover" /> : <div aria-hidden className="mb-4 grid aspect-square w-full place-items-center rounded-xl bg-primary/10 font-display text-4xl text-primary">{m.name.slice(0, 1)}</div>}
      <h3 className="font-display text-lg font-semibold">{m.name}</h3>
      <p className="text-sm text-accent">{m.role}</p>
      {m.bio && <p className="mt-2 text-sm text-muted">{m.bio}</p>}
      {m.socialLinks.length > 0 && <p className="mt-3 flex flex-wrap gap-3 text-sm">{m.socialLinks.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink">{l.platform}</a>)}</p>}
    </li>
  );
}

export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex flex-col rounded-card border border-line/25 bg-surface p-6">
      <blockquote className="text-lg">{t.quote}</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        {t.avatar && <Img media={t.avatar} className="h-11 w-11 rounded-full object-cover" />}
        <span><span className="block font-medium">{t.author}</span><span className="text-sm text-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span></span>
      </figcaption>
    </figure>
  );
}
