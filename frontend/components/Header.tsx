"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { LANGS } from "@/lib/i18n";
import type { NavItem, Settings } from "@/types";
import { langMeta, useApp } from "./providers";
import { BrandWordmark } from "./BrandWordmark";

function NavLink({ i, className, onClick, current }: { i: NavItem; className?: string; onClick?: () => void; current?: boolean }) {
  return i.type === "external"
    ? <a href={i.href} target={i.target} rel="noopener noreferrer" aria-current={current ? "page" : undefined} className={className} onClick={onClick}>{i.label}</a>
    : <Link href={i.href} target={i.target} aria-current={current ? "page" : undefined} className={className} onClick={onClick}>{i.label}</Link>;
}

export function ThemeToggle() {
  const { theme, toggleTheme, t } = useApp();
  return (
    <button onClick={toggleTheme} aria-label={t.theme} title={t.theme} className="grid h-10 w-10 place-items-center rounded-xl border border-line/30 hover:bg-line/10">
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function LanguageSwitcher() {
  const { lang, setLang, t } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, []);
  const cur = langMeta(lang);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={t.language} className="flex h-10 items-center gap-2 rounded-xl border border-line/30 px-3 hover:bg-line/10">
        <span className={`fi fi-${cur.flag} fis rounded-full`} aria-hidden /> <span className="language-switcher-code text-sm uppercase">{cur.code}</span>
      </button>
      {open && (
        <ul role="listbox" className="absolute end-0 z-50 mt-2 w-44 rounded-card border border-line/30 bg-surface p-1 shadow-lg">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button role="option" aria-selected={l.code === lang} onClick={() => { setLang(l.code); setOpen(false); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start hover:bg-line/10 aria-selected:font-semibold">
                <span className={`fi fi-${l.flag} fis rounded-full`} aria-hidden /> {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Header({ settings, items }: { settings: Settings; items: NavItem[] }) {
  const { t } = useApp();
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const wrap = useRef<HTMLElement>(null);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpenId(null); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpenId(null), setMobile(false));
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, []);
  const visible = items.filter((i) => i.visible);
  const primaryLinks: NavItem[] = [
    { id: "nav-projects", label: "Projects", href: "/projects", type: "internal", target: "_self", visible: true, order: 0, children: [] },
    { id: "nav-industries", label: "Industries", href: "/industries", type: "internal", target: "_self", visible: true, order: 0, children: [] },
    { id: "nav-blog", label: "Blog", href: "/blog", type: "internal", target: "_self", visible: true, order: 0, children: [] },
  ];
  const missingLinks = primaryLinks.filter((link) => !visible.some((item) => item.href === link.href));
  const contactIndex = visible.findIndex((item) => item.href === "/contact");
  const navItems = contactIndex < 0
    ? [...visible, ...missingLinks]
    : [...visible.slice(0, contactIndex), ...missingLinks, ...visible.slice(contactIndex)];
  const whatsappHref = "https://wa.me/923307340666";
  const whatsappButton = <a
    href={whatsappHref}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with us on WhatsApp"
    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 px-3 text-sm font-semibold text-[#25D366] transition hover:border-[#25D366]/70 hover:bg-[#25D366]/20"
  >
    <svg aria-hidden="true" viewBox="0 0 32 32" className="h-5 w-5 fill-current">
      <path d="M16.02 3.2c-7.02 0-12.73 5.7-12.73 12.72 0 2.25.59 4.45 1.7 6.4L3.2 28.8l6.63-1.74a12.7 12.7 0 0 0 6.18 1.58h.01c7.01 0 12.72-5.7 12.72-12.72 0-3.4-1.32-6.6-3.73-9.01a12.64 12.64 0 0 0-8.99-3.72Zm0 23.27h-.01a10.58 10.58 0 0 1-5.4-1.48l-.39-.23-3.93 1.03 1.05-3.83-.25-.4a10.56 10.56 0 0 1-1.63-5.64c0-5.83 4.74-10.57 10.57-10.57 2.82 0 5.47 1.1 7.46 3.1a10.5 10.5 0 0 1 3.1 7.47c0 5.83-4.74 10.57-10.57 10.57Zm5.8-7.92c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.74.16-.22.33-.84 1.05-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.95-1.82-2.27-.19-.33-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.22-.32.33-.54.1-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.02-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.32-1.14 1.1-1.14 2.7 0 1.6 1.17 3.15 1.33 3.37.16.21 2.3 3.52 5.57 4.94.78.34 1.39.54 1.86.7.78.25 1.5.22 2.06.13.63-.1 1.9-.78 2.17-1.54.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
    </svg>
    <span className="hidden xl:inline">WhatsApp</span>
  </a>;
  return (
    <header ref={wrap} className="sticky top-0 z-40 border-b border-line/20 bg-bg/85 backdrop-blur">
      {(settings.contactEmail || settings.offices.length > 0) && (
        <div className="hidden border-b border-line/20 text-sm text-muted md:block">
          <div className="mx-auto flex max-w-7xl justify-between px-6 py-2">
            {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
            <span>{settings.offices.map((o) => `${o.city}, ${o.country}`).join("  |  ")}</span>
          </div>
        </div>
      )}
      <nav aria-label="Main" className="site-main-nav mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
        <Link href="/" aria-label={`${settings.siteName} home`} className="header-brand flex items-center gap-2">
          <img src="/next-innovations-mark.webp" alt="" width={50} height={32} className="h-8 w-auto shrink-0" />
          <BrandWordmark name={settings.siteName} className="header-brand-wordmark" />
        </Link>
        <ul className="hidden items-center gap-1 xl:flex">
          {navItems.map((i) => (
            <li key={i.id} className="relative">
              {i.children.length ? (
                <>
                  <button aria-expanded={openId === i.id} onClick={() => setOpenId(openId === i.id ? null : i.id)} className="flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-line/10">{i.label}<ChevronDown size={14} /></button>
                  {openId === i.id && (
                    <div className="absolute start-0 top-full mt-2 grid w-[34rem] grid-cols-2 gap-6 rounded-card border border-line/30 bg-surface p-6 shadow-xl">
                      {i.children.filter((c) => c.visible).map((c) => (
                        <div key={c.id}>
                          <NavLink i={c} className="font-display font-semibold hover:text-accent" onClick={() => setOpenId(null)} />
                          <ul className="mt-2 space-y-1">{c.children.filter((x) => x.visible).map((x) => <li key={x.id}><NavLink i={x} className="text-sm text-muted hover:text-ink" onClick={() => setOpenId(null)} /></li>)}</ul>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : <NavLink i={i} current={pathname === i.href || (i.href !== "/" && pathname.startsWith(`${i.href}/`))} className="inline-flex min-h-10 items-center whitespace-nowrap rounded-lg px-3 py-2 hover:bg-line/10" />}
            </li>
          ))}
        </ul>
        <div className="site-header-actions flex shrink-0 items-center gap-2">
          <LanguageSwitcher /><ThemeToggle />
          {whatsappButton}
          {settings.headerCta && <Link href={settings.headerCta.href} className="header-cta hidden shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 font-semibold md:block">{settings.headerCta.label}</Link>}
          <button className="grid h-10 w-10 place-items-center rounded-xl border border-line/30 xl:hidden" aria-label={t.menu} aria-controls="mobile-primary-navigation" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      {mobile && (
        <div id="mobile-primary-navigation" className="max-h-[70vh] overflow-y-auto border-t border-line/20 px-6 py-4 xl:hidden">
          {navItems.map((i) => (
            <div key={i.id} className="py-2">
              <NavLink i={i} current={pathname === i.href || (i.href !== "/" && pathname.startsWith(`${i.href}/`))} className="block font-medium" onClick={() => setMobile(false)} />
              {i.children.flatMap((c) => [c, ...c.children]).filter((x) => x.visible).map((x) => <NavLink key={x.id} i={x} current={pathname === x.href || (x.href !== "/" && pathname.startsWith(`${x.href}/`))} className="block py-1 ps-4 text-sm text-muted" onClick={() => setMobile(false)} />)}
            </div>
          ))}
          <div className="mt-3 border-t border-line/20 pt-3">
            {whatsappButton}
            {settings.headerCta && <Link href={settings.headerCta.href} className="header-cta mt-3 flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl px-4 font-semibold">{settings.headerCta.label}</Link>}
          </div>
        </div>
      )}
    </header>
  );
}
