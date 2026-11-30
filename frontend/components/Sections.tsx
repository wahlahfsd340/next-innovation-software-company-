import Link from "next/link";
import type { Block, Faq, Service, Settings } from "@/types";
import { ServiceCard } from "./Cards";
import { HeroVisual } from "./Hero";
import { Img } from "./Img";

const wrap = "mx-auto max-w-7xl px-6";
const btn = "inline-flex rounded-xl px-6 py-3 font-medium transition hover:opacity-90";

export function HeroSection({ blocks }: { blocks: Block[] }) {
  const h1 = blocks.find((b) => b.type === "heading");
  const text = blocks.find((b) => b.type === "richText");
  const buttons = blocks.filter((b) => b.type === "button");
  return (
    <section className={`${wrap} grid items-center gap-10 py-20 md:grid-cols-[1.2fr_1fr] md:py-28`}>
      <div>
        {h1?.type === "heading" && <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{h1.data.text}</h1>}
        {/* html is sanitized server-side per the API contract */}
        {text?.type === "richText" && <div className="prose-ni mt-6 max-w-xl text-lg" dangerouslySetInnerHTML={{ __html: text.data.html }} />}
        <div className="mt-8 flex flex-wrap gap-3">
          {buttons.map((b, i) => b.type === "button" && <Link key={b.id} href={b.data.href} className={`${btn} ${i === 0 ? "bg-primary text-white" : "border border-line/40"}`}>{b.data.label}</Link>)}
        </div>
      </div>
      <div className="flex justify-center"><HeroVisual /></div>
    </section>
  );
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b) => {
    if (b.type === "heading") return <h2 key={b.id} className={`${wrap} mt-24 font-display text-3xl font-semibold`}>{b.data.text}</h2>;
    if (b.type === "richText") return <div key={b.id} className={`${wrap} prose-ni mt-4 max-w-2xl`} dangerouslySetInnerHTML={{ __html: b.data.html }} />;
    if (b.type === "metrics") return (
      <section key={b.id} className="mt-4 border-y border-line/20 bg-surface"><dl className={`${wrap} grid grid-cols-2 gap-8 py-10 md:grid-cols-4`}>
        {b.data.items.map((m) => <div key={m.label}><dd className="font-display text-4xl font-semibold text-accent">{m.value}</dd><dt className="mt-1 text-muted">{m.label}</dt></div>)}
      </dl></section>);
    if (b.type === "featureGrid") return (
      <ol key={b.id} className={`${wrap} mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-5`}>
        {b.data.items.map((f, i) => <li key={f.title} className="rounded-card border border-line/25 bg-surface p-5"><span className="text-sm text-accent">{i + 1}</span><h3 className="mt-2 font-display font-semibold">{f.title}</h3><p className="mt-1 text-sm text-muted">{f.description}</p></li>)}
      </ol>);
    if (b.type === "image" && b.data.media) return <figure key={b.id} className={`${wrap} mt-8`}><Img media={b.data.media} alt={b.data.alt} className="h-auto w-full rounded-card" /></figure>;
    return null;
  })}</>;
}

export function ServicesSection({ services, title, more }: { services: Service[]; title: string; more: string }) {
  if (!services.length) return null;
  return (
    <section className={`${wrap} mt-24`}>
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => <ServiceCard key={s.id} s={s} more={more} />)}
      </div>
    </section>
  );
}

export function FaqSection({ faqs, title }: { faqs: Faq[]; title: string }) {
  if (!faqs.length) return null;
  return (
    <section className={`${wrap} mt-24 max-w-3xl`}>
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      <div className="mt-6 divide-y divide-line/25 rounded-card border border-line/25 bg-surface">
        {faqs.map((f) => <details key={f.id} className="group p-5"><summary className="cursor-pointer font-medium">{f.question}</summary><p className="mt-3 text-muted">{f.answer}</p></details>)}
      </div>
    </section>
  );
}

export function CtaSection({ settings, title }: { settings: Settings; title?: string }) {
  if (!settings.headerCta) return null;
  return (
    <section className={`${wrap} my-24`}>
      <div className="rounded-card bg-primary px-8 py-14 text-center text-white">
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold">{title ?? settings.siteName}</h2>
        <Link href={settings.headerCta.href} className={`${btn} mt-6 bg-white text-primary`}>{settings.headerCta.label}</Link>
      </div>
    </section>
  );
}
