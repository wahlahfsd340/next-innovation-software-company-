import type { Metadata } from "next";
import { AboutExperience } from "@/components/AboutExperience";
import { Prose } from "@/components/Prose";
import { getLang, getPage, getSettings, getTeam } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [page, lang] = await Promise.all([getPage("about").catch(() => null), getLang()]);
  return pageMeta(page?.seo, page?.title ?? dict(lang).about, undefined);
}

export default async function AboutPage() {
  const [page, team, settings, lang] = await Promise.all([getPage("about").catch(() => null), getTeam(), getSettings(), getLang()]);
  const t = dict(lang);
  // If the CMS page opens with its own H1, the header below uses it and the body skips it to avoid two H1s.
  const first = page?.sections[0];
  const body = first?.type === "heading" && first.data.level === 1 ? page!.sections.slice(1) : page?.sections ?? [];
  return (<>
    <AboutExperience
      team={team}
      settings={settings}
      homeLabel={t.home}
      contactLabel={t.discuss}
      story={body.length > 0 ? <Prose blocks={body} narrow /> : undefined}
    />
  </>);
}
