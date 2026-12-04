"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Award, Check, ChevronRight,
  Code2, LockKeyhole, Search,
  ShieldCheck, Sparkles, Workflow, X,
} from "lucide-react";
import type { Project, Settings } from "@/types";
import { useInfinitePublicList } from "@/hooks/useInfinitePublicList";
import { useGsapReveal } from "@/hooks/useGsapReveal";
import { gsap, ScrollTrigger } from "@/anim";

const categories = [
  "All Projects",
  "MERN & Cloud",
  "Mobile Applications",
  "Enterprise & ERP",
  "E-Commerce & SEO",
  "Industrial & IoT",
];

const showcaseProjects = [
  {
    title: "Sango Automation",
    category: "Industrial & IoT",
    summary: "Leading manufacturer of linear robots, cam indexers, planetary gearboxes and hollow rotary tables for factory automation.",
    outcomes: ["100k+ Units", "Global B2B Sales", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "REACT", "TAILWIND CSS", "SEO SCHEMA"],
    url: "https://www.sango-automation.com",
    domain: "www.sango-automation.com",
    preview: "A RELIABLE MANUFACTURER FOR CAM INDEXER",
    visual: "machines",
    details: "An industrial product platform that gives engineering buyers clear access to product specifications, manufacturing capabilities and technical enquiries.",
  },
  {
    title: "Sango CNC",
    category: "Industrial & IoT",
    summary: "Professional rapid prototyping and CNC machining services platform connecting engineers with high-precision manufacturing.",
    outcomes: ["50+ Materials", "3-Day Turnaround", "Enterprise Scalable System"],
    technologies: ["REACT", "NEXT.JS", "POSTGRESQL", "TAILWIND CSS"],
    url: "https://www.sangocnc.com",
    domain: "www.sangocnc.com",
    preview: "Precision Parts, Without the Waiting.",
    visual: "cnc",
    details: "A manufacturing services experience built to make quoting, material selection and production capabilities easier for engineering teams.",
  },
  {
    title: "XC Machining",
    category: "Industrial & IoT",
    summary: "Custom metal and plastic parts manufacturing with automated instant quotes, ISO 9001 workflows and global shipping.",
    outcomes: ["10k+ Parts", "99% On-Time", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "REACT", "NODE.JS", "SEO OPTIMIZATION"],
    url: "https://www.xcmachining.com",
    domain: "www.xcmachining.com",
    preview: "CNC Machining Prototyping",
    visual: "machining",
    details: "A digital manufacturing platform that connects product teams with custom machined parts, production services and a clear quote journey.",
  },
  {
    title: "MorThinks",
    category: "MERN & Cloud",
    summary: "Modern web presence for a creative digital agency showcasing portfolios, services and high-end interactive UI/UX designs.",
    outcomes: ["Awards Nominee", "100 Lighthouse", "Enterprise Scalable System"],
    technologies: ["REACT", "FRAMER MOTION", "TAILWIND CSS", "VERCEL"],
    url: "https://morthinks.com",
    domain: "morthinks.com",
    preview: "HIGH PERFORMANCE AUTO FILM MANUFACTURER",
    visual: "creative",
    details: "A high-impact digital presence designed to make the agency's work, services and creative approach easy to explore.",
  },
  {
    title: "Open Bear Gate Automation",
    category: "E-Commerce & SEO",
    summary: "Factory-direct automatic gate opener e-commerce portal with 24V DC specifications and wholesale ordering.",
    outcomes: ["50k+ Annual Sales", "Secure Checkouts", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "SHOPIFY PLUS", "TAILWIND CSS", "GLOBAL CDN"],
    url: "https://openbear.com/en",
    domain: "openbear.com/en",
    preview: "Smart Access. Built for Everyday.",
    visual: "commerce",
    details: "A direct-to-customer commerce experience for gate automation products, with a clear path from product discovery to secure checkout.",
  },
  {
    title: "Tripod Turnstile",
    category: "Enterprise & ERP",
    summary: "Global B2B showcase for enterprise security turnstiles, flap barriers and full-height access control systems.",
    outcomes: ["80,000+ Installs", "50+ Countries", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "REACT", "CLOUDFLARE", "SEO SCHEMA"],
    url: "https://www.tripod-turnstile.com",
    domain: "www.tripod-turnstile.com",
    preview: "Engineered for Every Entry.",
    visual: "security",
    details: "An enterprise product catalogue for access-control equipment, organized around product families, use cases and international enquiries.",
  },
  {
    title: "LaiNexus",
    category: "Enterprise & ERP",
    summary: "Corporate technology portal providing advanced engineering services, rapid manufacturing and global supply-chain solutions.",
    outcomes: ["Enterprise Grade", "Zero Downtime", "Enterprise Scalable System"],
    technologies: ["REACT 19", "NEXT.JS", "TAILWIND CSS"],
    url: "https://www.lainexus.com",
    domain: "www.lainexus.com",
    preview: "Start your own business with us",
    visual: "corporate",
    details: "A corporate platform bringing engineering services, operational information and a polished company presence together.",
  },
  {
    title: "TopProto",
    category: "Industrial & IoT",
    summary: "On-demand manufacturing platform for rapid prototyping, CNC machining, injection molding and 3D printing.",
    outcomes: ["Instant Quotes", "Fast Turnaround", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "NODE.JS", "POSTGRESQL", "AWS S3"],
    url: "https://topproto.com",
    domain: "topproto.com",
    preview: "Custom Prototyping Services",
    visual: "prototype",
    details: "A manufacturing portal designed to make prototyping services, production processes and quote requests easy to navigate.",
  },
  {
    title: "HolaRide Admin Telemetry",
    category: "Enterprise & ERP",
    summary: "Real-time fleet management and ride-hailing administration with live GPS tracking and automated driver dispatch.",
    outcomes: ["10k+ Daily Trips", "99.9% Uptime", "Enterprise Scalable System"],
    technologies: ["REACT", "NODE.JS", "EXPRESS", "MYSQL"],
    url: "https://fleet.holarides.net/admin",
    domain: "fleet.holarides.net/admin",
    preview: "Welcome, Admin!",
    visual: "dashboard",
    details: "An operations console for monitoring active trips, driver availability, platform activity and fleet dispatch in real time.",
  },
  {
    title: "HolaRide Passenger App",
    category: "Mobile Applications",
    summary: "Production Android and iOS ride-hailing app with multi-modal booking, live GPS fare calculation and digital payments.",
    outcomes: ["10k+ Downloads", "<2s Matching", "Enterprise Scalable System"],
    technologies: ["REACT NATIVE", "GOOGLE MAPS API", "WEBSOCKETS", "REDUX"],
    url: "https://play.google.com/store/search?q=HolaRide&c=apps",
    domain: "play.google.com/store/apps",
    preview: "Hola Ride",
    visual: "mobile",
    details: "A passenger-focused mobile experience for discovering rides, tracking drivers and managing trips from a phone.",
  },
  {
    title: "HolaDriver App",
    category: "Mobile Applications",
    summary: "Dedicated driver app with real-time navigation, earnings dashboard and offline-first trip buffering.",
    outcomes: ["Top Rated", "Always Online", "Enterprise Scalable System"],
    technologies: ["REACT NATIVE", "BACKGROUND GEOLOCATION", "FIREBASE"],
    url: "https://play.google.com/store/search?q=HolaDriver&c=apps",
    domain: "play.google.com/store/apps",
    preview: "Hola Driver",
    visual: "driver",
    details: "A companion mobile app that helps drivers manage assignments, navigate journeys and keep trip activity available.",
  },
  {
    title: "Die Wohnen",
    category: "E-Commerce & SEO",
    summary: "Modern interior design and furniture e-commerce platform built for the German market.",
    outcomes: ["German Market", "High Performance", "Enterprise Scalable System"],
    technologies: ["NEXT.JS", "REACT", "TAILWIND CSS"],
    url: "https://www.diewohnen.de",
    domain: "www.diewohnen.de",
    preview: "Schön wohnen. Besser leben.",
    visual: "interior",
    details: "A German-language furniture and interiors shopping experience with product discovery and editorial-inspired presentation.",
  },
];

type ProjectEntry = {
  id: string;
  title: string;
  category: string;
  summary: string;
  outcomes: string[];
  technologies: string[];
  image?: string;
  url?: string;
  domain?: string;
  preview?: string;
  visual: string;
  details: string;
  slug?: string;
  isCms?: boolean;
};

function classifyProject(project: Project): string {
  const search = `${project.title} ${project.industry} ${project.summary}`.toLowerCase();
  if (/mobile|android|ios|passenger|driver/.test(search)) return "Mobile Applications";
  if (/e-commerce|ecommerce|shop|retail|furniture/.test(search)) return "E-Commerce & SEO";
  if (/industrial|manufactur|cnc|machin|automation|iot|prototype/.test(search)) return "Industrial & IoT";
  if (/enterprise|erp|fleet|admin|platform/.test(search)) return "Enterprise & ERP";
  return "MERN & Cloud";
}

function getEntries(projects: Project[]): ProjectEntry[] {
  if (projects.length) return projects.map((project, index) => ({
    id: project.id,
    title: project.title,
    category: classifyProject(project),
    summary: project.summary,
    outcomes: project.outcomes.slice(0, 3),
    technologies: project.technologies,
    image: project.coverImage?.url,
    visual: `cms-${index % 5}`,
    details: project.solution,
    slug: project.slug,
    isCms: true,
  }));
  return showcaseProjects.map((project, index) => ({ ...project, id: project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), visual: `${project.visual} tone-${index % 4}` }));
}

function ProjectPreview({ project, index }: { project: ProjectEntry; index: number }) {
  if (project.image) {
    return <div className="projects-preview projects-preview-image"><img src={project.image} alt={`${project.title} project preview`} loading="lazy" /><span className="projects-preview-number">/ {String(index + 1).padStart(2, "0")}</span></div>;
  }
  return (
    <div className={`projects-preview projects-preview-${project.visual}`}>
      <div className="projects-browser-bar"><span><i /><i /><i /></span><small>{project.domain ?? "nextinnovations.com"}</small><span className="projects-browser-menu">Home&nbsp;&nbsp; Solutions&nbsp;&nbsp; About</span></div>
      <div className="projects-preview-screen">
        <p>{project.category.toUpperCase()} · ENGINEERED FOR REAL WORK</p>
        <h3>{project.preview ?? project.title}</h3>
        <span className="projects-preview-subline">{project.title}</span>
        <div className="projects-artwork" aria-hidden="true">
          <span className="projects-artwork-orbit" />
          <span className="projects-artwork-block projects-artwork-block-one" />
          <span className="projects-artwork-block projects-artwork-block-two" />
          <span className="projects-artwork-block projects-artwork-block-three" />
          <span className="projects-artwork-line" />
          <span className="projects-artwork-spark">✦</span>
        </div>
        <span className="projects-preview-button">Explore platform <ArrowRight size={10} /></span>
      </div>
      <span className="projects-preview-number">/ {String(index + 1).padStart(2, "0")}</span>
    </div>
  );
}

function CaseCard({ project, index, side }: { project: ProjectEntry; index: number; side: "left" | "right" }) {
  return (
    <article className={`projects-card projects-card--${side}`} data-project-reveal>
      <ProjectPreview project={project} index={index} />
      <div className="projects-card-content">
        <div className="projects-card-eyebrow"><span>{project.category}</span><small>{String(index + 1).padStart(2, "0")}</small></div>
        <h2>{project.title}</h2>
        <p className="projects-card-summary">{project.summary}</p>
        <ul className="projects-outcomes">
          {(project.outcomes.length ? project.outcomes : [project.category, "Product engineering", "Built to scale"]).map((outcome) => <li key={outcome}><Check size={13} />{outcome}</li>)}
        </ul>
        <div className="projects-tech">{project.technologies.slice(0, 4).map((tech) => <span key={tech}>{tech}</span>)}</div>
        {project.isCms && project.slug
          ? <Link className="projects-blueprint" href={`/projects/${project.slug}`}>Inspect case study blueprint <ArrowRight size={13} /></Link>
          : <details className="projects-blueprint-details"><summary className="projects-blueprint">Inspect case study blueprint <ArrowRight size={13} /></summary><p>{project.details}</p></details>}
        <div className="projects-card-footer"><span>{project.domain ?? project.category}</span>{project.url && <a href={project.url} target="_blank" rel="noopener noreferrer">Visit live site <ArrowUpRight size={12} /></a>}</div>
      </div>
    </article>
  );
}

function WhatsAppLink() {
  return <a className="projects-whatsapp" href="https://wa.me/923307340666" target="_blank" rel="noopener noreferrer">
    <svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16.02 3.2c-7.02 0-12.73 5.7-12.73 12.72 0 2.25.59 4.45 1.7 6.4L3.2 28.8l6.63-1.74a12.7 12.7 0 0 0 6.18 1.58h.01c7.01 0 12.72-5.7 12.72-12.72 0-3.4-1.32-6.6-3.73-9.01a12.64 12.64 0 0 0-8.99-3.72Zm0 23.27h-.01a10.58 10.58 0 0 1-5.4-1.48l-.39-.23-3.93 1.03 1.05-3.83-.25-.4a10.56 10.56 0 0 1-1.63-5.64c0-5.83 4.74-10.57 10.57-10.57 2.82 0 5.47 1.1 7.46 3.1a10.5 10.5 0 0 1 3.1 7.47c0 5.83-4.74 10.57-10.57 10.57Zm5.8-7.92c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.74.16-.22.33-.84 1.05-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.95-1.82-2.27-.19-.33-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.22-.32.33-.54.1-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.02-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.32-1.14 1.1-1.14 2.7 0 1.6 1.17 3.15 1.33 3.37.16.21 2.3 3.52 5.57 4.94.78.34 1.39.54 1.86.7.78.25 1.5.22 2.06.13.63-.1 1.9-.78 2.17-1.54.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" /></svg>
    WhatsApp
  </a>;
}

function ProjectTimelineMotion({ revision }: { revision: string }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".projects-page");
    const timeline = root?.querySelector<HTMLElement>(".projects-timeline");
    const progress = timeline?.querySelector<HTMLElement>(".projects-timeline-progress");
    if (!root || !timeline || !progress) return;

    timeline.querySelectorAll<HTMLElement>(".projects-card").forEach((card) => {
      delete card.dataset.projectMotionReady;
    });

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const animateNewCards = () => {
        const cards = gsap.utils.toArray<HTMLElement>(".projects-card:not([data-project-motion-ready])", timeline);
        cards.forEach((card) => {
          card.dataset.projectMotionReady = "true";
          const fromX = card.classList.contains("projects-card--left") ? -82 : 82;
          gsap.fromTo(card, { autoAlpha: 0, x: fromX, y: 18 }, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 86%", once: true },
          });
        });
      };

      const observer = new MutationObserver(() => {
        animateNewCards();
        ScrollTrigger.refresh();
      });
      observer.observe(timeline, { childList: true, subtree: true });
      animateNewCards();

      gsap.fromTo(progress, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: timeline, start: "top 72%", end: "bottom 62%", scrub: 0.45 },
      });

      return () => observer.disconnect();
    });

    ScrollTrigger.refresh();
    return () => motion.revert();
  }, [revision]);

  return null;
}

export function ProjectsExperience({ projects: initialProjects, pagination, settings }: { projects: Project[]; pagination?: { hasNextPage: boolean; total: number }; settings: Settings }) {
  const [category, setCategory] = useState("All Projects");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const feed = useInfinitePublicList<Project>({
    resource: "projects",
    initialItems: initialProjects,
    initialHasNextPage: pagination?.hasNextPage ?? false,
    autoLoad: category === "All Projects" && !debouncedQuery,
  });
  const projects = useMemo(() => getEntries(feed.items), [feed.items]);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);
  const filtered = useMemo(() => projects.filter((project) => {
    const categoryMatch = category === "All Projects" || project.category === category;
    const text = `${project.title} ${project.category} ${project.summary} ${project.technologies.join(" ")}`.toLowerCase();
    return categoryMatch && text.includes(debouncedQuery.trim().toLowerCase());
  }), [category, projects, debouncedQuery]);
  const totalProjects = pagination?.total || projects.length;
  const timelineRows = useMemo(() => {
    const rows: Array<[ProjectEntry, ProjectEntry?]> = [];
    for (let index = 0; index < filtered.length; index += 2) {
      rows.push([filtered[index], filtered[index + 1]]);
    }
    return rows;
  }, [filtered]);
  const timelineRevision = `${category}|${debouncedQuery}`;
  const cta = settings.headerCta ?? { label: "Start Your Project", href: "/contact" };
  useGsapReveal(".projects-page", "[data-project-reveal]:not(.projects-card)", filtered);

  return (
    <div className="projects-page">
      <section className="projects-hero">
        <div className="projects-hero-backdrop" />
        <div className="projects-container">
          <nav aria-label="Breadcrumb" className="projects-breadcrumb"><Link href="/">Home</Link><ChevronRight size={14} /><span>Projects &amp; Case Studies</span></nav>
          <div className="projects-hero-copy">
            <div>
              <p className="projects-live-label"><Award size={14} /> {totalProjects || 11} LIVE PRODUCTION SYSTEMS</p>
              <h1>Real Systems<br />Engineered For <span>Real Business Impact.</span></h1>
            </div>
            <p className="projects-hero-intro">Every project is a live, mission-critical system shipped for international clients. Click any card to inspect the full engineering case study blueprint.</p>
          </div>
          <dl className="projects-proof">
            <div><dd>100+</dd><dt>PROJECTS DELIVERED</dt></div>
            <div><dd>10,000+</dd><dt>DAILY TRIPS MANAGED</dt></div>
            <div><dd>50+</dd><dt>COUNTRIES REACHED</dt></div>
            <div><dd>High-Availability</dd><dt>MULTI-REGION CLOUD</dt></div>
          </dl>
          <div className="projects-hero-callout">
            <span className="projects-callout-icon"><Sparkles size={20} /></span>
            <div><strong>Need a custom system built for your business?</strong><p>Direct senior engineers, transparent sprints, and 100% IP ownership.</p></div>
            <div className="projects-callout-actions"><Link href="/contact">Get free estimate <ArrowRight size={14} /></Link><WhatsAppLink /></div>
          </div>
          <a className="projects-scroll" href="#project-registry"><span>EXPLORE THE PROJECT REGISTRY</span><ArrowDownRight size={15} /></a>
        </div>
      </section>

      <section className="projects-registry" id="project-registry">
        <div className="projects-container">
          <div className="projects-registry-heading" data-project-reveal>
            <p className="projects-eyebrow"><span />SELECTED WORK · LIVE IN PRODUCTION</p>
            <h2>Built to make a <span>real difference.</span></h2>
            <p>From manufacturing and mobility to commerce and enterprise platforms, explore the systems we have helped bring to life.</p>
          </div>
          <div className="projects-filter-bar" data-project-reveal>
            <div className="projects-filter-list" role="group" aria-label="Filter projects">
              {categories.map((item) => <button key={item} type="button" className={category === item ? "is-active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
            </div>
            <label className="projects-search"><Search size={17} /><span className="sr-only">Search projects</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by project, tech stack, or category..." />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}</label>
          </div>
          <div className="projects-results-bar"><p><strong>{filtered.length}</strong> {filtered.length === 1 ? "project" : "projects"} in the registry</p><span>SHOWING {filtered.length ? String(filtered.length).padStart(2, "0") : "00"} / {String(totalProjects).padStart(2, "0")} SYSTEMS</span></div>
          {filtered.length
            ? <div className="projects-timeline">
              <span className="projects-timeline-track" aria-hidden="true" />
              <span className="projects-timeline-progress" aria-hidden="true" />
              {timelineRows.map(([left, right], rowIndex) => (
                <div className="projects-timeline-row" key={`${left.id}:${right?.id ?? "empty"}`}>
                  <CaseCard project={left} index={rowIndex * 2} side="left" />
                  {right
                    ? <CaseCard project={right} index={rowIndex * 2 + 1} side="right" />
                    : <div className="projects-timeline-spacer" aria-hidden="true" />}
                  <span className="projects-timeline-node" aria-hidden="true" />
                </div>
              ))}
              <ProjectTimelineMotion revision={timelineRevision} />
            </div>
            : <div className="projects-empty"><Search size={24} /><h3>No matching projects</h3><p>Try a different search term or select another category.</p><button type="button" onClick={() => { setCategory("All Projects"); setQuery(""); }}>Reset filters</button></div>}
          {feed.hasNextPage && <div ref={feed.sentinelRef} className="h-px" aria-hidden="true" />}
          {feed.loading && <div role="status" aria-label="Loading more projects" className="mt-5 grid gap-4 md:grid-cols-2">
            {[0, 1].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/5" />)}
          </div>}
          {feed.error && <p role="alert" className="mt-5 text-center text-sm text-cyan-100">{feed.error} <button type="button" className="underline underline-offset-4" onClick={() => void feed.loadNextPage()}>Try again</button></p>}
          {feed.hasNextPage && <div className="mt-5 text-center"><button type="button" className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-5 py-2 text-sm text-cyan-100 transition hover:bg-cyan-300/20" disabled={feed.loading} onClick={() => void feed.loadNextPage()}>{feed.loading ? "Loading…" : "Load more projects"}</button></div>}
        </div>
      </section>

      <section className="projects-difference">
        <div className="projects-container">
          <div className="projects-section-heading" data-project-reveal><p className="projects-eyebrow"><span />WHY NEXT INNOVATIONS</p><h2>Not Your Typical <span>Software House</span></h2><p>Our real competition is the sea of software houses and agencies that overpromise and underdeliver. Here’s what we do differently.</p></div>
          <div className="projects-difference-grid">
            {[
              { icon: Code2, title: "Senior Engineers, Not Outsourced Freelancers", text: "We assign dedicated senior engineers who stay on your project from Sprint 0 to launch." },
              { icon: LockKeyhole, title: "100% IP Ownership, Zero Vendor Lock-in", text: "Your repository, database schema and design files belong to you on delivery—no licensing fees and no dependency on us to keep running." },
              { icon: Workflow, title: "Weekly Sprint Demos, Not Radio Silence", text: "See working software every week, not just a status email. Stay close to what is being built and why." },
              { icon: ShieldCheck, title: "Direct Access to Engineers, No Middlemen", text: "Talk to the people writing the code, with clear communication and direct project visibility." },
            ].map((item) => { const Icon = item.icon; return <article className="projects-difference-card" key={item.title} data-project-reveal><Icon size={22} /><h3>{item.title}</h3><p>{item.text}</p></article>; })}
          </div>
        </div>
      </section>

      <section className="projects-final-section">
        <div className="projects-final-card projects-container" data-project-reveal>
          <div className="projects-final-bg" />
          <div className="projects-final-copy"><p className="projects-eyebrow"><span />YOUR NEXT BUILD STARTS HERE</p><h2>Ready to add your project to this registry?</h2><p>We design, build, and ship custom web apps, AI systems, and mobile platforms with clear sprint milestones.</p><Link href={cta.href}>{cta.label || "Initiate Project Proposal"} <ArrowRight size={18} /></Link></div>
        </div>
      </section>
    </div>
  );
}
