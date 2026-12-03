import Link from "next/link";
import {
  BadgeCheck, Facebook, Globe2, Instagram, Linkedin, Mail, MapPin, Phone,
} from "lucide-react";
import type { NavItem, Settings } from "@/types";
import { BrandWordmark } from "./BrandWordmark";

const capabilityLinks = [
  { label: "Artificial Intelligence & GenAI", href: "/services/ai-automation" },
  { label: "Custom Full-Stack Web Development", href: "/services/custom-software" },
  { label: "Video Editing & Motion Graphics", href: "/services" },
  { label: "Local Business Solutions (Restaurants & Gyms)", href: "/services" },
  { label: "E-Commerce Web Development", href: "/services/digital-platforms" },
  { label: "WordPress Development Services", href: "/services/custom-software" },
  { label: "Mobile App Development (iOS/Android)", href: "/services/mobile-apps" },
  { label: "Android App Development", href: "/services/mobile-apps" },
  { label: "Enterprise SaaS & ERP Systems", href: "/services/custom-software" },
  { label: "MERN Stack Web Development", href: "/services/custom-software" },
  { label: "UI/UX & Product Design Systems", href: "/services/product-design" },
  { label: "Cloud Architecture & DevOps", href: "/services/cloud-devops" },
  { label: "Cloud Migration Services", href: "/services/cloud-devops" },
  { label: "Medical & Dental Billing RCM", href: "/services" },
  { label: "Digital Marketing & Growth SEO", href: "/services" },
];

const companyLinks = [
  { label: "Home", href: "/" },
  { label: "About Next Innovations", href: "/about" },
  { label: "Software Development UK", href: "/services/custom-software" },
  { label: "AI Engineering Studio", href: "/services/ai-automation" },
  { label: "All Engineering Services", href: "/services" },
  { label: "Video Editing & Motion", href: "/services" },
  { label: "Live Projects & Work", href: "/projects" },
  { label: "Case Studies", href: "/projects" },
  { label: "Industries We Serve", href: "/industries" },
  { label: "Our Process", href: "/about" },
  { label: "Technologies We Use", href: "/services" },
  { label: "Client Testimonials", href: "/" },
  { label: "Careers", href: "/contact" },
  { label: "Engineering Blog", href: "/blog" },
  { label: "Request a Proposal", href: "/contact" },
];

const offices = [
  { flag: "pk", country: "Pakistan", role: "Engineering HQ" },
  { flag: "gb", country: "UK", role: "Global HQ" },
  { flag: "us", country: "USA", role: "Client Desk" },
];

const locations = [
  { flag: "gb", title: "Head Office (UK):", address: "Tech House, 18 Business Park Road, London CR0 4NX, United Kingdom", phone: "+44 7944 448779" },
  { flag: "pk", title: "Engineering HQ (Pakistan):", address: "Kohinoor Plaza, Jaranwala Road, Faisalabad, Punjab, Pakistan", phone: "+92 330 7340666" },
  { flag: "us", title: "USA & Americas Client Desk:", address: "Dedicated EST/PST Time-Zone Overlap & Client Success", note: "US Client Accounts" },
  { flag: "cn", title: "China Liaison Hub:", address: "Asia-Pacific Technology & Trade Operations" },
];

function flattenNavigation(items: NavItem[]): NavItem[] {
  return items.filter((item) => item.visible).flatMap((item) => [item, ...flattenNavigation(item.children)]);
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return <Link href={href}>{children}</Link>;
}

export function Footer({ settings, groups }: { settings: Settings; groups: NavItem[]; officesLabel?: string }) {
  const navItems = flattenNavigation(groups);
  const resolveHref = (label: string, fallback: string) =>
    navItems.find((item) => item.label.trim().toLowerCase() === label.trim().toLowerCase())?.href ?? fallback;
  const email = settings.contactEmail || "hello@nextinnovationstech.com";
  const socialDefaults = [
    { platform: "Facebook", url: "" },
    { platform: "Instagram", url: "https://www.instagram.com/next_innovations786/" },
    { platform: "LinkedIn", url: "" },
  ];
  const socials = socialDefaults.map((fallback) => ({
    ...fallback,
    ...settings.socialLinks.find((link) => link.platform.toLowerCase() === fallback.platform.toLowerCase()),
  }));
  const socialIcon = (platform: string) => {
    if (platform === "Facebook") return <Facebook size={17} />;
    if (platform === "Instagram") return <Instagram size={17} />;
    return <Linkedin size={17} />;
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        <section className="site-footer-brand" aria-label="Company information">
          <Link className="site-footer-logo" href="/" aria-label={`${settings.siteName} home`}>
            <img src="/next-innovations-mark.webp" alt="" width={75} height={48} />
            <BrandWordmark name={settings.siteName} className="site-footer-wordmark" />
          </Link>
          <p className="site-footer-description">Next Innovations is a premier software development house &amp; AI solutions company helping high-growth startups and enterprises build, launch, and scale market-defining digital products worldwide.</p>

          <div className="site-footer-presence">
            <h2 className="site-footer-eyebrow"><Globe2 size={15} /> GLOBAL PRESENCE &amp; OFFICES</h2>
            <ul className="site-footer-office-cards">
              {offices.map((office) => <li key={office.country}><span className={`site-footer-flag-icon fi fi-${office.flag} fis`} aria-hidden="true" /><span><strong>{office.country}</strong><small>{office.role}</small></span></li>)}
            </ul>
          </div>

          <address className="site-footer-addresses">
            {locations.map((location) => (
              <div className="site-footer-address" key={location.title}>
                <span className={`site-footer-flag site-footer-flag-icon fi fi-${location.flag} fis`} aria-hidden="true" />
                <p><strong>{location.title}</strong> {location.address}</p>
                {location.phone && <a className="site-footer-contact-line" href={`tel:${location.phone.replace(/[^\d+]/g, "")}`}><Phone size={15} />{location.phone}</a>}
                {(location.title.startsWith("USA") || location.title.startsWith("China")) && <a className="site-footer-contact-line" href={`mailto:${email}`}><Mail size={15} />{email}{location.note ? " (US Client Accounts)" : ""}</a>}
              </div>
            ))}
          </address>
        </section>

        <nav className="site-footer-column" aria-label="Capabilities">
          <h2 className="site-footer-heading">CAPABILITIES</h2>
          <ul>{capabilityLinks.map((item) => <li key={item.label}><FooterLink href={resolveHref(item.label, item.href)}>{item.label}</FooterLink></li>)}</ul>
        </nav>

        <nav className="site-footer-column" aria-label="Company">
          <h2 className="site-footer-heading">COMPANY</h2>
          <ul>{companyLinks.map((item) => <li key={item.label}><FooterLink href={resolveHref(item.label, item.href)}>{item.label}</FooterLink></li>)}</ul>
        </nav>

        <section className="site-footer-connect" aria-label="Connect">
          <h2 className="site-footer-heading">CONNECT</h2>
          <p className="site-footer-connect-copy">Follow our engineering updates &amp; product releases.</p>
          <ul className="site-footer-socials" aria-label="Social profiles">
            {socials.map((social) => <li key={social.platform}>{social.url
              ? <a href={social.url} aria-label={social.platform} target="_blank" rel="noopener noreferrer">{socialIcon(social.platform)}</a>
              : <span aria-hidden="true">{socialIcon(social.platform)}</span>}</li>)}
          </ul>
          <div className="site-footer-certification">
            <BadgeCheck size={17} />
            <div><strong>PSEB Registered IT Exporter</strong><small>Pakistan Software Export Board Certified</small></div>
          </div>
        </section>
      </div>
      <div className="site-footer-bottom"><span>© {new Date().getFullYear()} {settings.siteName}. All Rights Reserved.</span><a href={`mailto:${email}`}><Mail size={14} />{email}</a></div>
    </footer>
  );
}
