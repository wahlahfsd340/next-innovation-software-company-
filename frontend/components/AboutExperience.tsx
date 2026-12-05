"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownRight, ArrowRight, Award, BrainCircuit, Check, ChevronRight, Cloud,
  Code2, Compass, Cpu, Globe2, Heart, Layers3, Lightbulb, LockKeyhole,
  Rocket, ShieldCheck, Sparkles, Target, Workflow,
} from "lucide-react";
import type { Settings, TeamMember } from "@/types";
import { useGsapReveal } from "@/hooks/useGsapReveal";
import { gsap, ScrollTrigger } from "@/anim";

const foundersImage = "/about/why-us-founders.avif";

type AboutPerson = {
  name: string;
  role: string;
  image?: string;
  focus?: string;
  experience?: string;
  bio?: string;
  skills?: string[];
};

const localTeam: AboutPerson[] = [
  {
    name: "Muhammad Talha",
    role: "Founder & CEO of Next Innovations Tech · Principal AI Systems Architect",
    image: "/about/talha%20team.avif",
    experience: "5.7+",
    bio: "With 5.7+ years of deep engineering mastery, specializes in production LLM fine-tuning, autonomous AI agent workflows, predictive machine learning pipelines, and scalable enterprise cloud backends. Directly directs and mentors elite engineering teams delivering 100+ mission-critical software solutions for US, UK, and global clients with guaranteed 100% IP ownership and agile velocity.",
    skills: ["Gen AI & LLMs", "Autonomous AI Agents", "Machine Learning", "AI Automation", "System Architecture", "AWS DevOps"],
  },
  {
    name: "Muhammad Saad",
    role: "Co-Founder & Head of Engineering",
    image: "/about/saad.avif",
    experience: "5.5+",
    bio: "With 5.5+ years shipping enterprise MERN software and deep integration experience across Salesforce, HubSpot, Bullhorn, Walmart Marketplace APIs, and high-performance cloud backends.",
    skills: ["Next.js", "Node.js", "Docker", "Cloud Architecture", "PostgreSQL"],
  },
  {
    name: "Khuram Shahzad",
    role: "Lead UI/UX and Graphic Designer",
    image: "/about/team-khuram-hd.avif",
    experience: "10.0+",
    bio: "With 10+ years of experience crafting premium digital products, high-fidelity design systems, and cohesive brand identities for global applications.",
    skills: ["UI/UX Design", "Graphic Design", "Figma", "Design Systems", "Brand Strategy", "Wireframings"],
  },
  {
    name: "Muhammad Bilal Afzaal",
    role: "Senior Backend Engineer",
    image: "/about/team-bilal.avif",
    experience: "4.5+",
    bio: "Specializes in enterprise PHP, Laravel, microservices, complex SQL optimization, custom API architecture, and cloud deployments.",
    skills: ["PHP", "Laravel", "MySQL", "REST APIs", "Redis", "Microservices"],
  },
  {
    name: "Hammad",
    role: "Senior Full-Stack Engineer",
    image: "/about/team-hammad.avif",
    experience: "4.0+",
    bio: "Specializes in modern React and Next.js architectures, complex web applications, microservices, state management, and high-performance frontend engineering.",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "Tailwind CSS", "REST APIs"],
  },
  {
    name: "Hoorain Fatima",
    role: "Product & UI/UX Designer",
    image: "/about/team-hoorain.avif",
    experience: "3.5+",
    bio: "Specializes in wireframing, high-fidelity Figma prototypes, React and Next.js layouts, brand identity, data dashboards, e-commerce interfaces, and developer-ready design systems.",
    skills: ["Figma", "UI/UX Design", "Prototyping", "React & Next.js", "Tailwind CSS", "Brand Identity"],
  },
  {
    name: "Muhammad Sameer",
    role: "SEO & Digital Growth Strategist",
    image: "/about/team-seo.avif",
    experience: "4.0+",
    bio: "Specializes in technical SEO audits, programmatic search architecture, organic keyword dominance, high-authority link building, and conversion optimization.",
    skills: ["Technical SEO", "Programmatic SEO", "Google Search Console", "Ahrefs & Semrush", "SERP & Schema"],
  },
  {
    name: "Muhammad Hussain",
    role: "Data Entry Specialist",
    image: "/about/team-hussain.avif",
    experience: "2.0+",
    bio: "With 2+ years of enterprise experience at TCS Pvt Ltd managing high-volume data operations, record verification, inventory tracking systems, and dataset auditing with high precision.",
    skills: ["Data Entry", "TCS Systems", "Data Verification"],
  },
  {
    name: "Muhammad",
    role: "Digital Marketing Specialist",
    image: "/about/team1.avif",
    experience: "3.5+",
    bio: "Driving performance campaigns, multi-channel growth strategies, SEO visibility, PPC advertising, and lead acquisition across global markets.",
    skills: ["Digital Marketing", "PPC Ads", "Growth Strategy", "Campaign Management", "Lead Generation"],
  },
];

const principles = [
  { icon: ShieldCheck, title: "Quality built in", text: "Thoughtful reviews, useful tests and reliable releases are part of the work from day one.", color: "mint" },
  { icon: BrainCircuit, title: "AI with a purpose", text: "We use AI where it solves a real problem, with clear guardrails and people in control.", color: "cyan" },
  { icon: Workflow, title: "Clear, steady delivery", text: "Small milestones and regular demos make progress visible and keep priorities aligned.", color: "blue" },
  { icon: LockKeyhole, title: "Security matters", text: "We consider privacy, access and data handling throughout design and implementation.", color: "rose" },
  { icon: Layers3, title: "Made to evolve", text: "Maintainable foundations help your product adapt as your customers and plans change.", color: "violet" },
  { icon: Heart, title: "People first", text: "Good software starts with listening to the people who will rely on it every day.", color: "amber" },
];

const capabilities = [
  { icon: Code2, number: "01", label: "PRODUCT ENGINEERING", title: "Web platforms & custom software", text: "Purpose-built applications, customer portals and internal tools designed around the way your business works.", tags: ["Web apps", "SaaS", "APIs"] },
  { icon: BrainCircuit, number: "02", label: "INTELLIGENT SYSTEMS", title: "AI & workflow automation", text: "Practical AI features and connected workflows that reduce repetitive work and make information easier to use.", tags: ["AI features", "Automation", "Integrations"] },
  { icon: Cpu, number: "03", label: "MOBILE EXPERIENCES", title: "Mobile app development", text: "Useful, responsive mobile experiences that help your customers and teams get things done on the go.", tags: ["iOS", "Android", "Cross-platform"] },
  { icon: Cloud, number: "04", label: "CLOUD FOUNDATIONS", title: "Cloud, DevOps & delivery", text: "Deployment pipelines, cloud infrastructure and operational foundations for dependable product releases.", tags: ["Cloud", "DevOps", "Monitoring"] },
  { icon: Compass, number: "05", label: "PRODUCT DESIGN", title: "UX research & interface design", text: "Clear user journeys and accessible interfaces shaped by real needs, not decoration alone.", tags: ["Research", "UI/UX", "Prototyping"] },
  { icon: Globe2, number: "06", label: "DIGITAL GROWTH", title: "SEO & digital experiences", text: "Technical foundations and content experiences that make your products easier to find and understand.", tags: ["Technical SEO", "Analytics", "Content"] },
];

const milestones = [
  { year: "2016", title: "A small team with a big idea", text: "Next Innovations begins with a simple goal: make useful technology that helps businesses move forward.", icon: Rocket },
  { year: "Growing", title: "From projects to partnerships", text: "The team grows across engineering, product design and digital delivery, working alongside clients from first idea to launch.", icon: Globe2 },
  { year: "Today", title: "Building for what comes next", text: "We bring software, cloud and emerging AI capabilities together to solve practical, real-world challenges.", icon: Sparkles },
];

const portals = [
  { id: "mission", label: "OUR MISSION", icon: Target, title: "Make ambitious ideas real.", text: "We turn complex business challenges into thoughtful digital products: useful today, and ready to grow tomorrow." },
  { id: "vision", label: "OUR VISION", icon: Lightbulb, title: "Technology that moves people forward.", text: "A future where great engineering feels clear, collaborative and accessible to every team with a meaningful idea." },
  { id: "values", label: "OUR VALUES", icon: Heart, title: "Build with care. Stand behind the work.", text: "Honest communication, respect for people and craftsmanship in the details guide the way we work together." },
] as const;

function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return <p className="about-kicker"><span className="about-kicker-number">{number}</span>{children}</p>;
}

export function AboutExperience({
  team, settings, story, homeLabel, contactLabel,
}: {
  team: TeamMember[];
  settings: Settings;
  story?: ReactNode;
  homeLabel: string;
  contactLabel: string;
}) {
  const [activePortal, setActivePortal] = useState<(typeof portals)[number]["id"]>("mission");
  const [activePerson, setActivePerson] = useState(0);
  const people: AboutPerson[] = team.length
    ? team.map((person) => {
        const fallback = localTeam.find((member) => member.name.toLowerCase() === person.name.trim().toLowerCase());
        return {
          name: person.name,
          role: person.role,
          image: person.portrait?.url ?? fallback?.image,
          focus: person.department ?? fallback?.focus,
          experience: person.experience ?? fallback?.experience,
          bio: person.bio?.trim() ? person.bio : fallback?.bio,
          skills: person.skills ?? fallback?.skills,
        };
      })
    : localTeam;
  const selectedPortal = portals.find((portal) => portal.id === activePortal) ?? portals[0];
  const cta = settings.headerCta ?? { label: contactLabel, href: "/contact" };
  useGsapReveal(".about-page", "[data-reveal]");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = document.querySelector<HTMLElement>(".about-capabilities-section");
    const grid = document.querySelector<HTMLElement>(".about-capability-grid");
    if (!section || !grid) return;

    const media = gsap.matchMedia();
    media.add("(min-width: 641px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(grid, { xPercent: -8 });
      const tween = gsap.to(grid, {
        xPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "bottom 75%",
          scrub: 1,
        },
      });
      return () => tween.scrollTrigger?.kill();
    });

    const cards = Array.from(document.querySelectorAll<HTMLElement>(".about-person-card"));
    const cleanups: Array<() => void> = [];
    cards.forEach((card) => {
      const reset = () => gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.45, ease: "power2.out" });
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        gsap.to(card, { rotateY: x * 4, rotateX: y * -4, y: -6, duration: 0.32, overwrite: true, transformPerspective: 900 });
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", reset);
      cleanups.push(() => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", reset);
      });
    });

    return () => {
      media.revert();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [people.length]);

  return (
    <main className="about-page overflow-hidden">
      <section className="about-hero">
        <div className="about-container">
          <nav aria-label="Breadcrumb" className="about-breadcrumb">
            <Link href="/">{homeLabel}</Link><ChevronRight size={14} aria-hidden="true" /><span>About us</span>
          </nav>
          <div className="about-hero-grid">
            <div className="about-hero-copy" data-reveal>
              <p className="about-eyebrow"><span className="about-live-dot" /> INDEPENDENT THINKING. ENGINEERED TO LAST.</p>
              <h1>We build the software that helps <span>ambitious businesses grow.</span></h1>
              <p className="about-hero-lede">From a first big idea to the next stage of growth, we bring product thinking, experienced engineering and practical AI together to make technology work for people.</p>
              <div className="about-hero-actions">
                <Link className="about-button about-button-primary" href={cta.href}>{cta.label}<ArrowRight size={17} /></Link>
                <a className="about-button about-button-quiet" href="#our-story">Discover our story<ArrowDownRight size={17} /></a>
              </div>
              <div className="about-hero-proof">
                <span><Check size={15} /> Direct collaboration</span>
                <span><Check size={15} /> Built around your goals</span>
              </div>
            </div>
            <div className="about-hero-visual" data-reveal>
              <div className="about-image-halo" />
              <img className="about-founder-image" src={foundersImage} alt="The Next Innovations founders" fetchPriority="high" />
              <div className="about-image-caption">
                <span className="about-caption-mark"><Sparkles size={16} /></span>
                <span><strong>People behind the product</strong><small>One team, working toward your next big step</small></span>
              </div>
              <div className="about-image-badge"><span>EST.</span><strong>2016</strong><small>Building since</small></div>
              <span className="about-orbit about-orbit-one" /><span className="about-orbit about-orbit-two" />
            </div>
          </div>
          <div className="about-proof-grid" data-reveal>
            <div><span className="about-proof-icon"><Rocket size={18} /></span><span><strong>Since 2016</strong><small>Growing through real work</small></span></div>
            <div><span className="about-proof-icon"><Code2 size={18} /></span><span><strong>Built in-house</strong><small>People who make the product</small></span></div>
            <div><span className="about-proof-icon"><Globe2 size={18} /></span><span><strong>Global outlook</strong><small>Working across borders</small></span></div>
            <div><span className="about-proof-icon"><LockKeyhole size={18} /></span><span><strong>Your product, your code</strong><small>Designed for your ownership</small></span></div>
          </div>
        </div>
      </section>

      {story && (
        <section id="our-story" className="about-story about-container" data-reveal>
          <div className="about-story-aside"><SectionLabel number="01">A NOTE FROM OUR TEAM</SectionLabel><p>Our story</p></div>
          <div className="about-story-copy">{story}</div>
        </section>
      )}

      <section className="about-purpose about-container" data-reveal>
        <div className="about-section-heading">
          <div><SectionLabel number="02">WHAT GUIDES OUR WORK</SectionLabel><h2>Purpose, people <span>& progress.</span></h2></div>
          <p>Good technology is more than code. It is a clear reason to build, a team that cares about the outcome, and a thoughtful path from idea to impact.</p>
        </div>
        <div className="about-purpose-layout">
          <div className="about-portals" role="tablist" aria-label="Our purpose and values">
            {portals.map((portal) => {
              const Icon = portal.icon;
              const active = activePortal === portal.id;
              return (
                <button key={portal.id} className={`about-portal${active ? " is-active" : ""}`} type="button" role="tab" aria-selected={active} aria-controls="about-purpose-panel" onClick={() => setActivePortal(portal.id)}>
                  <span className="about-portal-ring"><Icon size={24} /></span><span className="about-portal-label">{portal.label}</span><span className="about-portal-title">{portal.title}</span><span className="about-portal-explore">{active ? "SELECTED" : "EXPLORE"} <ArrowRight size={13} /></span>
                </button>
              );
            })}
          </div>
          <div className="about-purpose-panel" id="about-purpose-panel" role="tabpanel">
            <div className="about-panel-topline"><span className="about-live-dot" /> {selectedPortal.label} <span>·</span> THE REASON WE BUILD</div>
            <div className="about-panel-body"><selectedPortal.icon className="about-panel-icon" size={28} /><h3>{selectedPortal.title}</h3><p>{selectedPortal.text}</p></div>
            <div className="about-panel-footer"><span>OUR PROMISE</span><strong>Useful work. Thoughtful partnership.</strong></div>
          </div>
        </div>
        <div className="about-principles-intro">
          <div><SectionLabel number="03">THE WAY WE WORK</SectionLabel><h2>Good work comes from <span>good principles.</span></h2></div>
          <p>These are the small, everyday choices that make a product more reliable and a partnership feel more human.</p>
        </div>
        <div className="about-principle-grid">
          {principles.map((principle) => {
            const Icon = principle.icon;
            return <article className={`about-principle about-tone-${principle.color}`} key={principle.title} data-reveal><span className="about-principle-icon"><Icon size={20} /></span><span className="about-card-index">{principle.color.toUpperCase()} / 0{principles.indexOf(principle) + 1}</span><h3>{principle.title}</h3><p>{principle.text}</p></article>;
          })}
        </div>
      </section>

      <section className="about-capabilities-section">
        <div className="about-container">
          <div className="about-section-heading" data-reveal>
            <div><SectionLabel number="04">FROM FIRST SKETCH TO NEXT RELEASE</SectionLabel><h2>One team for the <span>whole journey.</span></h2></div>
            <p>Bring us a challenge, a product idea or a system that needs a fresh start. We can help you find the right next step and build it with care.</p>
          </div>
          <div className="about-capability-grid">
            {capabilities.map((capability) => {
              const Icon = capability.icon;
              return (
                <article className="about-capability" key={capability.number} data-reveal>
                  <div className="about-capability-top"><span className="about-capability-icon"><Icon size={20} /></span><span className="about-card-index">CAPABILITY {capability.number}</span></div>
                  <p className="about-capability-label">{capability.label}</p><h3>{capability.title}</h3><p className="about-capability-copy">{capability.text}</p>
                  <div className="about-tags">{capability.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  <Link href="/services" className="about-text-link">Explore services <ArrowRight size={15} /></Link>
                </article>
              );
            })}
          </div>
          <div className="about-stack-bar" data-reveal><div><span className="about-live-dot" /> OUR EVERYDAY TOOLKIT</div><p>Product strategy <i /> UX & UI <i /> Web & mobile <i /> AI & automation <i /> Cloud & DevOps</p></div>
        </div>
      </section>

      <section className="about-team-section">
        <div className="about-container">
          <div className="about-team-heading" data-reveal>
            <div><SectionLabel number="05">THE PEOPLE BEHIND THE WORK</SectionLabel><h2>Real people. <span>Thoughtful engineering.</span></h2><p>A multidisciplinary team bringing design, software, data and delivery together to help turn plans into progress.</p></div>
            <div className="about-team-note"><span className="about-team-note-icon"><Award size={20} /></span><span><strong>Built together</strong><small>Good ideas get better when different perspectives meet.</small></span></div>
          </div>
          <div className="about-team-grid">
            {people.map((person, index) => {
              const fallback = localTeam[index % localTeam.length];
              const active = activePerson === index;
              return (
                <article
                  className={`about-person-card${active ? " is-active" : ""}`}
                  key={`${person.name}-${index}`}
                  data-reveal
                  tabIndex={0}
                  aria-label={`${person.name}: ${person.role}`}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setActivePerson(index);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse") {
                      setActivePerson((current) => current === index ? -1 : current);
                    }
                  }}
                  onFocus={() => setActivePerson(index)}
                  onClick={() => setActivePerson(index)}
                >
                  <div className="about-person-photo-wrap"><img className="about-person-photo" src={person.image ?? fallback.image} alt={person.name} loading="lazy" /><span className="about-person-count">TEAM / {String(index + 1).padStart(2, "0")}</span><span className="about-person-arrow"><ArrowDownRight size={17} /></span></div>
                  <div className="about-person-info">
                    <h3>{person.name}</h3>
                    {person.experience && <p className="about-person-experience">{person.experience} YEARS DEPTH</p>}
                    <p className="about-person-role">{person.role}</p>
                    {person.bio && <p className="about-person-bio">{person.bio}</p>}
                    {person.focus && <span className="about-person-focus">{person.focus}</span>}
                    {person.skills && person.skills.length > 0 && <ul className="about-person-skills" aria-label={`${person.name} expertise`}>
                      {person.skills.map((skill) => <li key={skill}>{skill}</li>)}
                    </ul>}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="about-journey-section about-container">
        <div className="about-journey-intro" data-reveal><SectionLabel number="06">A JOURNEY STILL IN MOTION</SectionLabel><h2>Built over time. <span>Ready for what’s next.</span></h2><p>Every chapter has taught us something about making technology more useful, more thoughtful and easier to grow.</p></div>
        <div className="about-timeline">
          {milestones.map((milestone, index) => {
            const Icon = milestone.icon;
            return <article className="about-milestone" key={milestone.year} data-reveal><span className="about-timeline-marker"><Icon size={17} /></span><span className="about-milestone-year">{milestone.year}</span><div className="about-milestone-copy"><h3>{milestone.title}</h3><p>{milestone.text}</p></div><span className="about-milestone-count">CHAPTER 0{index + 1}</span></article>;
          })}
        </div>
      </section>

      {settings.offices.length > 0 && (
        <section className="about-offices-section">
          <div className="about-container">
            <div className="about-section-heading" data-reveal><div><SectionLabel number="07">WHERE TO FIND US</SectionLabel><h2>Local roots. <span>Global perspective.</span></h2></div><p>We work with ambitious teams in different places and time zones, staying close to the people and goals behind every project.</p></div>
            <div className="about-office-grid">{settings.offices.map((office) => <article className="about-office-card" key={office.label} data-reveal><span className="about-office-icon"><Globe2 size={19} /></span><h3>{office.label}</h3><p>{office.city}, {office.country}</p>{office.address && <small>{office.address}</small>}</article>)}</div>
          </div>
        </section>
      )}

      <section className="about-final-cta about-container" data-reveal>
        <div className="about-cta-glow" /><div className="about-cta-content"><span className="about-cta-eyebrow"><span className="about-live-dot" /> YOUR NEXT CHAPTER STARTS HERE</span><h2>Have a challenge worth <span>solving?</span></h2><p>Let’s talk about what you’re building, where you want to go, and how the right team can help you get there.</p><Link className="about-button about-button-primary" href={cta.href}>{cta.label}<ArrowRight size={17} /></Link><div className="about-cta-assurances"><span><Check size={14} /> A real conversation</span><span><Check size={14} /> A clear next step</span><span><Check size={14} /> No pressure</span></div></div>
        <div className="about-cta-watermark" aria-hidden="true">NI</div>
      </section>
    </main>
  );
}
