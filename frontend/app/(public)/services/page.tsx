import type { Metadata } from "next";
import { ServiceCard } from "@/components/Cards";
import { PageHeader, wrap } from "@/components/PageHeader";
import { CtaSection } from "@/components/Sections";
import { getLang, getServices, getSettings } from "@/lib/api";
import { dict } from "@/lib/i18n";
import type { Service } from "@/types";

export async function generateMetadata(): Promise<Metadata> { return { title: dict(await getLang()).services }; }

export default async function ServicesPage() {
  const [services, settings, lang] = await Promise.all([getServices(), getSettings(), getLang()]);
  const t = dict(lang);
  const groups = new Map<string, { title: string; items: Service[] }>();
  for (const s of services) { const g = groups.get(s.category.slug) ?? { title: s.category.title, items: [] }; g.items.push(s); groups.set(s.category.slug, g); }
  return (<>
    <PageHeader title={t.services} intro={t.servicesIntro} crumbs={[{ label: t.home, href: "/" }, { label: t.services }]} />
    <div className={`${wrap} space-y-14 py-14`}>
      {[...groups.entries()].map(([slug, g]) => (
        <section key={slug} aria-labelledby={`cat-${slug}`}>
          <h2 id={`cat-${slug}`} className="font-display text-2xl font-semibold">{g.title}</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{g.items.map((s) => <ServiceCard key={s.id} s={s} more={t.more} revealDetails featuresLabel={t.features} technologiesLabel={t.technologies} />)}</div>
        </section>
      ))}
    </div>
    <CtaSection settings={settings} title={t.discuss} />
  </>);
}
