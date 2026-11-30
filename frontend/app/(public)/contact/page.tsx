import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHeader, wrap } from "@/components/PageHeader";
import { getLang, getServices, getSettings } from "@/lib/api";
import { dict } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> { return { title: dict(await getLang()).contact }; }

export default async function ContactPage() {
  const [settings, services, lang] = await Promise.all([getSettings(), getServices(), getLang()]);
  const t = dict(lang);
  return (<>
    <PageHeader title={t.contactTitle} intro={t.contactIntro} crumbs={[{ label: t.home, href: "/" }, { label: t.contact }]} />
    <div className={`${wrap} grid gap-12 py-14 lg:grid-cols-[1fr_22rem]`}>
      <ContactForm services={services.map((s) => s.title)} />
      <aside className="space-y-8">
        {settings.contactEmail && <div><h2 className="font-display font-semibold">{t.writeUs}</h2><a href={`mailto:${settings.contactEmail}`} className="mt-1 block text-accent">{settings.contactEmail}</a></div>}
        {settings.phoneNumbers && settings.phoneNumbers.length > 0 && (
          <div><h2 className="font-display font-semibold">{t.callUs}</h2><ul className="mt-1 space-y-1">{settings.phoneNumbers.map((p) => <li key={p.value}>{p.label && <span className="text-muted">{p.label}: </span>}<a href={`tel:${p.value.replace(/[^+\d]/g, "")}`} className="text-accent">{p.value}</a></li>)}</ul></div>
        )}
        {settings.offices.length > 0 && (
          <div><h2 className="font-display font-semibold">{t.offices}</h2><ul className="mt-2 space-y-3">{settings.offices.map((o) => <li key={o.label}><p className="font-medium">{o.label}</p><p className="text-muted">{[o.address, o.city, o.country].filter(Boolean).join(", ")}</p></li>)}</ul></div>
        )}
      </aside>
    </div>
  </>);
}
