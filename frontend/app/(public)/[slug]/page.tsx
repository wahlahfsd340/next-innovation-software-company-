import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader, wrap } from "@/components/PageHeader";
import { Prose } from "@/components/Prose";
import { getLang, getPage, getSettings, orNotFound } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { CtaSection } from "@/components/Sections";

// Any page created in the admin panel (privacy policy, terms, landing pages...) is served here. Fixed routes such as /about win over this one.
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await orNotFound(getPage((await params).slug));
  return pageMeta(page.seo, page.title);
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;
  if (slug === "home") redirect("/");
  const [page, settings, lang] = await Promise.all([orNotFound(getPage(slug)), getSettings(), getLang()]);
  const t = dict(lang);
  const first = page.sections[0];
  const ownH1 = first?.type === "heading" && first.data.level === 1;
  const body = ownH1 ? page.sections.slice(1) : page.sections;
  return (<>
    <PageHeader title={ownH1 ? first.data.text : page.title} crumbs={[{ label: t.home, href: "/" }, { label: page.title }]} />
    <div className={`${wrap} py-12`}><Prose blocks={body} narrow /></div>
    <CtaSection settings={settings} title={t.discuss} />
  </>);
}
