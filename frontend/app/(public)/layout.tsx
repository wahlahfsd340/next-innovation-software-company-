import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SpiderWebTrail } from "@/components/SpiderWebTrail";
import { getLang, getNavigation, getSettings } from "@/lib/api";
import { dict } from "@/lib/i18n";
import { jsonLd, siteUrl } from "@/lib/seo";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, header, footer, lang] = await Promise.all([getSettings(), getNavigation("header"), getNavigation("footer"), getLang()]);
  const t = dict(lang);
  const org = { "@context": "https://schema.org", "@type": "Organization", name: settings.siteName, url: siteUrl(), ...(settings.logo && { logo: settings.logo.url }), ...(settings.contactEmail && { email: settings.contactEmail }), ...(settings.socialLinks.length && { sameAs: settings.socialLinks.map((l) => l.url) }) };
  return (
    <div className="public-site">
      <div className="public-site-content">
        <SpiderWebTrail />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white">{t.skip}</a>
        <Header settings={settings} items={header} />
        <main id="main">{children}</main>
        <Footer settings={settings} groups={footer} officesLabel={t.offices} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(org) }} />
      </div>
    </div>
  );
}
