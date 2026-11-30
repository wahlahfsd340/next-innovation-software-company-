import type { Metadata } from "next";
import Link from "next/link";
import { Img } from "@/components/Img";
import { ServiceCard } from "@/components/Cards";
import { PageHeader, wrap } from "@/components/PageHeader";
import { Prose } from "@/components/Prose";
import { CtaSection } from "@/components/Sections";
import { getLang, getService, getServices, getSettings, orNotFound } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await orNotFound(getService((await params).slug));
  return pageMeta(s.seo, s.title, s.excerpt, s.image);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [s, all, settings, lang] = await Promise.all([orNotFound(getService(slug)), getServices(), getSettings(), getLang()]);
  const t = dict(lang);
  const related = all.filter((x) => x.slug !== s.slug && x.category.slug === s.category.slug).slice(0, 3);
  const cta = { label: s.ctaLabel ?? t.discuss, href: s.ctaHref ?? "/contact" };
  return (<>
    <PageHeader title={s.title} intro={s.excerpt} crumbs={[{ label: t.home, href: "/" }, { label: t.services, href: "/services" }, { label: s.title }]}>
      <Link href={cta.href} className="inline-flex rounded-xl bg-primary px-6 py-3 font-medium text-white hover:opacity-90">{cta.label}</Link>
    </PageHeader>
    <div className={`${wrap} grid gap-12 py-14 lg:grid-cols-[1fr_20rem]`}>
      <article className="min-w-0">
        <Img media={s.image} eager className="mb-8 h-auto w-full rounded-card border border-line/20" />
        {s.description && s.description.length > 0 && <Prose blocks={s.description} narrow />}
      </article>
      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        {s.features && s.features.length > 0 && (
          <section className="rounded-card border border-line/25 bg-surface p-6"><h2 className="font-display text-lg font-semibold">{t.features}</h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 text-muted">{s.features.map((f) => <li key={f}>{f}</li>)}</ul></section>
        )}
        {s.technologies && s.technologies.length > 0 && (
          <section className="rounded-card border border-line/25 bg-surface p-6"><h2 className="font-display text-lg font-semibold">{t.technologies}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{s.technologies.map((x) => <li key={x} className="rounded-full border border-line/30 px-3 py-1 text-sm">{x}</li>)}</ul></section>
        )}
      </aside>
    </div>
    {related.length > 0 && (
      <section className={`${wrap} pb-14`}><h2 className="font-display text-2xl font-semibold">{t.relatedServices}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">{related.map((r) => <ServiceCard key={r.id} s={r} more={t.more} />)}</div></section>
    )}
    <CtaSection settings={settings} title={t.discuss} />
  </>);
}
