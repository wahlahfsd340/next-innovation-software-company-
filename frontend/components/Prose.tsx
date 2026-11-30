import Link from "next/link";
import type { Block } from "@/types";
import { Img } from "./Img";

const isExternal = (h: string) => /^https?:\/\//.test(h);
// Renders CMS blocks inside a column the page provides. `narrow` caps text width for comfortable reading.
export function Prose({ blocks, narrow = false }: { blocks: Block[]; narrow?: boolean }) {
  const text = narrow ? "max-w-3xl" : "";
  return (
    <div className="space-y-6">
      {blocks.map((b) => {
        switch (b.type) {
          case "heading": {
            const cls = b.data.level === 1 ? "font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl" : b.data.level === 2 ? "mt-10 font-display text-3xl font-semibold" : "mt-6 font-display text-xl font-semibold";
            const H = (`h${b.data.level}`) as "h1" | "h2" | "h3";
            return <H key={b.id} className={`${cls} ${text}`}>{b.data.text}</H>;
          }
          case "richText": return <div key={b.id} className={`prose-ni ${text}`} dangerouslySetInnerHTML={{ __html: b.data.html }} />; // sanitized server-side
          case "image": return b.data.media ? (
            <figure key={b.id}><Img media={b.data.media} alt={b.data.alt} className="h-auto w-full rounded-card border border-line/20" />{b.data.caption && <figcaption className="mt-2 text-sm text-muted">{b.data.caption}</figcaption>}</figure>
          ) : null;
          case "button": return isExternal(b.data.href)
            ? <a key={b.id} href={b.data.href} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl bg-primary px-6 py-3 font-medium text-white hover:opacity-90">{b.data.label}</a>
            : <Link key={b.id} href={b.data.href} className="inline-flex rounded-xl bg-primary px-6 py-3 font-medium text-white hover:opacity-90">{b.data.label}</Link>;
          case "featureGrid": return (
            <ul key={b.id} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {b.data.items.map((f) => <li key={f.title} className="rounded-card border border-line/25 bg-surface p-5"><h3 className="font-display font-semibold">{f.title}</h3><p className="mt-1 text-sm text-muted">{f.description}</p></li>)}
            </ul>);
          case "metrics": return (
            <dl key={b.id} className="grid grid-cols-2 gap-6 rounded-card border border-line/25 bg-surface p-6 md:grid-cols-4">
              {b.data.items.map((m) => <div key={m.label}><dd className="font-display text-3xl font-semibold text-accent">{m.value}</dd><dt className="mt-1 text-sm text-muted">{m.label}</dt></div>)}
            </dl>);
          default: return null;
        }
      })}
    </div>
  );
}
