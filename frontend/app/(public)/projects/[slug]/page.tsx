import type { Metadata } from "next";
import Link from "next/link";
import { Img } from "@/components/Img";
import { PageHeader, wrap } from "@/components/PageHeader";
import { CtaSection } from "@/components/Sections";
import { getLang, getProject, getSettings, orNotFound } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await orNotFound(getProject((await params).slug));
  return pageMeta(p.seo, p.title, p.summary, p.coverImage);
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [p, settings, lang] = await Promise.all([orNotFound(getProject(slug)), getSettings(), getLang()]);
  const t = dict(lang);
  const block = (title: string, body: string) => body && <section><h2 className="font-display text-2xl font-semibold">{title}</h2><p className="mt-3 max-w-3xl whitespace-pre-line text-muted">{body}</p></section>;
  return (<>
    <PageHeader title={p.title} intro={p.summary} crumbs={[{ label: t.home, href: "/" }, { label: t.projects, href: "/projects" }, { label: p.title }]}>
      {p.industry && <Link href={`/projects?industry=${encodeURIComponent(p.industry)}`} className="rounded-full border border-line/30 px-4 py-1.5 text-sm hover:bg-line/10">{p.industry}</Link>}
    </PageHeader>
    <article className={`${wrap} grid gap-12 py-14 lg:grid-cols-[1fr_18rem]`}>
      <div className="min-w-0 space-y-10">
        <Img media={p.coverImage} eager className="h-auto w-full rounded-card border border-line/20" />
        {block(t.challenge, p.challenge)}
        {block(t.solution, p.solution)}
        {p.outcomes.length > 0 && <section><h2 className="font-display text-2xl font-semibold">{t.outcomes}</h2><ul className="mt-3 list-disc space-y-2 ps-6 text-muted">{p.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></section>}
        {p.gallery.length > 0 && <section><h2 className="font-display text-2xl font-semibold">{t.gallery}</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{p.gallery.map((g) => <Img key={g.id} media={g} className="h-auto w-full rounded-card border border-line/20" />)}</div></section>}
      </div>
      {p.technologies.length > 0 && (
        <aside className="lg:sticky lg:top-24 lg:self-start"><div className="rounded-card border border-line/25 bg-surface p-6"><h2 className="font-display text-lg font-semibold">{t.technologies}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">{p.technologies.map((x) => <li key={x} className="rounded-full border border-line/30 px-3 py-1 text-sm">{x}</li>)}</ul></div></aside>
      )}
    </article>
    <CtaSection settings={settings} title={t.discuss} />
  </>);
}
