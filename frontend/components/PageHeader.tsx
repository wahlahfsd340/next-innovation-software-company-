import Link from "next/link";

export const wrap = "mx-auto max-w-7xl px-6";
export type Crumb = { label: string; href?: string };
// Page title block with breadcrumbs (also emitted as an accessible nav).
export function PageHeader({ title, intro, crumbs = [], children }: { title: string; intro?: string; crumbs?: Crumb[]; children?: React.ReactNode }) {
  return (
    <header className="border-b border-line/20 bg-surface/60">
      <div className={`${wrap} py-14 md:py-20`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              {crumbs.map((c, i) => <li key={c.label} className="flex items-center gap-2">{c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span aria-current="page">{c.label}</span>}{i < crumbs.length - 1 && <span aria-hidden>/</span>}</li>)}
            </ol>
          </nav>
        )}
        <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </header>
  );
}
