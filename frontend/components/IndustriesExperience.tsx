"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BarChart3, Bot, Building2, Check, ChevronDown,
  CircleDollarSign, Cloud, Code2, Cpu, Factory, GraduationCap,
  Heart, LockKeyhole, Network, Radio, Rocket, ShieldCheck, ShoppingCart,
  Truck, Workflow,
} from "lucide-react";
import type { Project, Settings } from "@/types";
import { ContactForm } from "@/components/ContactForm";
import { useGsapReveal } from "@/hooks/useGsapReveal";

const industries = [
  { title: "Industrial & Manufacturing", icon: Factory, text: "B2B portals, automation catalogs & quoting engines", tags: ["ERP SYSTEMS", "B2B PORTALS"], proof: "Automation catalogs, CNC quoting journeys and product portals built for manufacturers and engineering buyers.", linked: ["CNC B2B Catalog", "Sango Automation", "Sango CNC"], color: "blue" },
  { title: "Mobility & Fleet Tech", icon: Truck, text: "Ride-hailing platforms, GPS tracking & fleet management", tags: ["REAL-TIME GPS", "DRIVER MATCHING"], proof: "Passenger booking, driver workflows and fleet telemetry that keep trips and dispatch operations moving.", linked: ["HolaRide", "HolaDriver App"], color: "violet" },
  { title: "Healthcare & Medical Billing", icon: Heart, text: "HIPAA-aware RCM systems, billing automation & EMR integrations", tags: ["MEDICAL BILLING", "DENTAL RCM"], proof: "Healthcare operations software shaped around sensitive workflows, billing processes and responsible data handling.", linked: ["Medical RCM Suite"], color: "green" },
  { title: "Security & Access Control", icon: LockKeyhole, text: "Enterprise access systems, turnstile platforms & global B2B showcases", tags: ["ACCESS CONTROL SOFTWARE", "TURNSTILE SYSTEMS"], proof: "Product experiences for access-control manufacturers, with clear catalogs for global buyers and project teams.", linked: ["Tripod Turnstile"], color: "amber" },
  { title: "E-Commerce & D2C", icon: ShoppingCart, text: "Headless commerce, wholesale portals & custom storefronts", tags: ["HEADLESS COMMERCE", "WHOLESALE B2B PORTALS"], proof: "Customer and wholesale shopping experiences that connect product discovery with dependable ordering.", linked: ["Open Bear Gate Automation", "Die Wohnen"], color: "rose" },
  { title: "AI & SaaS Products", icon: Bot, text: "LLM integrations, AI dashboards & SaaS platform engineering", tags: ["AI AGENT DEVELOPMENT", "LLM INTEGRATION"], proof: "AI-enabled product experiences and SaaS platforms built around useful workflows, clear interfaces and production needs.", linked: ["MorThinks"], color: "cyan" },
  { title: "Fintech & Financial Services", icon: CircleDollarSign, text: "Payment systems, dashboards, subscription platforms & compliance", tags: ["PAYMENT GATEWAYS", "SUBSCRIPTION MANAGEMENT"], proof: "Secure, auditable experiences for financial workflows, transaction visibility and customer account management.", linked: ["Payment & account platforms"], color: "indigo" },
  { title: "EdTech & Learning Platforms", icon: GraduationCap, text: "LMS systems, course platforms & student engagement tools", tags: ["LMS DEVELOPMENT", "VIDEO STREAMING"], proof: "Learning journeys, course operations and progress tools for teams delivering digital education.", linked: ["Learning management systems"], color: "lime" },
  { title: "Logistics & Supply Chain", icon: Network, text: "Operations portals, shipment visibility & connected supply chains", tags: ["SUPPLY CHAIN PORTALS", "OPERATIONS DATA"], proof: "Operational platforms that give distributed teams a clearer view of services, workflows and supply-chain information.", linked: ["LaiNexus", "HolaRide Admin Telemetry"], color: "orange" },
];

const featuredCases = [
  {
    title: "HolaRide",
    category: "Mobility & Fleet Tech",
    type: "Mobile Platform",
    summary: "Modern ride-hailing & passenger mobility platform",
    detail: "Re-engineered the telemetry layer — Redis caching and WebSocket optimization cut API latency by 50%+ while keeping 10,000+ daily trips dispatching in real time.",
    metrics: ["50%+|Latency Drop", "10K+|Daily Trips", "10K+|Downloads"],
    icon: Truck,
    color: "violet",
    slug: "holaride",
  },
  {
    title: "MorThinks",
    category: "AI & SaaS Products",
    type: "SaaS Platform",
    summary: "AI-powered digital product & intelligent workflow platform",
    detail: "Built with intelligent workflows, natural language processing, and real-time AI-driven customer experiences on a scalable SaaS architecture.",
    metrics: ["LLM|Powered AI", "99%|Uptime", "Real-Time|AI"],
    icon: Bot,
    color: "cyan",
    slug: "morthinks",
  },
  {
    title: "CNC B2B Catalog",
    category: "Industrial & Manufacturing",
    type: "B2B Platform",
    summary: "Global automation catalog & real-time quoting engine",
    detail: "Built an instant-quoting engine for a CNC & robotics manufacturer — real-time pricing logic, geometric file parsing, and global CDN performance for 50+ countries.",
    metrics: ["50+|Countries", "Real-Time|Quoting", "Global|CDN"],
    icon: Factory,
    color: "blue",
    slug: "sango-cnc",
  },
];

const process = [
  { number: "01", title: "Research the Domain", text: "We study your industry workflows, compliance requirements, and constraints before any architecture.", icon: Network, color: "cyan" },
  { number: "02", title: "Build for Real Usage", text: "Systems designed around your peak load, operational patterns, and compliance needs—not templates.", icon: Workflow, color: "violet" },
  { number: "03", title: "Prove It in Production", text: "Launched, measured, and iterated against real usage data—not a staging environment.", icon: BarChart3, color: "green" },
  { number: "04", title: "Long-Term Partnership", text: "We stay with your product—adding features, improving performance, and scaling infrastructure.", icon: Rocket, color: "amber" },
];

const stack = [
  { title: "Web", icon: Network, tools: "React · Next.js · Vue", color: "blue" },
  { title: "Mobile", icon: Cpu, tools: "React Native · Flutter", color: "cyan" },
  { title: "AI / LLM", icon: Bot, tools: "OpenAI · LangChain · RAG", color: "violet" },
  { title: "Databases", icon: BarChart3, tools: "PostgreSQL · MongoDB · Redis", color: "green" },
  { title: "Cloud", icon: Cloud, tools: "AWS · Azure · GCP", color: "blue" },
  { title: "Backend", icon: Code2, tools: "Node.js · Python · .NET", color: "cyan" },
];

const questions = [
  { question: "Do you only work with companies in these industries?", answer: "No. These industries reflect projects and workflows we know well. We also work with teams in new sectors and start by learning your operating context." },
  { question: "Can I see actual projects from these industries?", answer: "Yes. Explore the featured work on this page and visit our projects registry for more shipped products and platforms." },
  { question: "How do you handle compliance requirements like HIPAA?", answer: "We identify applicable requirements early, design around appropriate access and data-handling practices, and align implementation with your compliance and security teams." },
  { question: "What if my industry is not listed here?", answer: "Tell us what your business does and where the operational challenges are. We will be clear about our experience and how we would approach discovery." },
  { question: "Do you work with startups or only established companies?", answer: "We work with both. Our delivery approach adapts to your stage, team, product scope and the evidence you need before investing further." },
];

function useIndustryReveals() {
  useGsapReveal(".industries-page", "[data-industry-reveal]");
}

function DeliveryRecord() {
  const records = [
    { title: "HolaRide", subtitle: "Mobility · Mobile Platform", icon: "🚘" },
    { title: "MorThinks", subtitle: "AI · SaaS Platform", icon: "🤖" },
    { title: "LaiNexus", subtitle: "Enterprise · Custom Software", icon: "🏢" },
    { title: "Medical RCM Suite", subtitle: "Healthcare · Billing Platform", icon: "🏥" },
    { title: "CNC B2B Catalog", subtitle: "Industrial · 50+ Countries", icon: "🏭" },
  ];
  return (
    <aside className="industries-record" data-industry-reveal aria-label="Delivery record">
      <div className="industries-record-heading"><span>DELIVERY RECORD</span><strong><i /> Live Projects</strong></div>
      <ul>{records.map((record) => <li key={record.title}><span className="industries-record-icon" aria-hidden="true">{record.icon}</span><span><b>{record.title}</b><small>{record.subtitle}</small></span><i>Live</i></li>)}</ul>
      <div className="industries-record-foot"><span>100% In-House Engineering</span><strong>Since 2016</strong></div>
    </aside>
  );
}

function CaseStudies({ projects }: { projects: Project[] }) {
  const cases = useMemo(() => {
    if (!projects.length) return featuredCases;
    const priorities = ["HolaRide", "MorThinks", "CNC"];
    const ordered = [...projects].sort((a, b) => {
      const ai = priorities.findIndex((name) => a.title.toLowerCase().includes(name.toLowerCase()));
      const bi = priorities.findIndex((name) => b.title.toLowerCase().includes(name.toLowerCase()));
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    }).slice(0, 3);
    return ordered.map((project, index) => {
      const fallback = featuredCases[index];
      return {
        ...fallback,
        title: project.title,
        category: project.industry || fallback.category,
        summary: project.summary,
        detail: project.solution || project.summary,
        metrics: project.outcomes.slice(0, 3).map((outcome) => `${outcome}|Outcome`),
        slug: project.slug,
      };
    });
  }, [projects]);

  return (
    <section className="industries-cases" id="industries-shipped">
      <div className="industries-container">
        <div className="industries-section-heading" data-industry-reveal><p className="industries-eyebrow"><span>[ REAL WORK. REAL RESULTS. ]</span></p><h2>Industries We Have Shipped Products In</h2><p>These are products live in production today.</p></div>
        <div className="industries-case-grid">
          {cases.map((item, index) => {
            const Icon = item.icon;
            return <article className={`industries-case-card industries-tone-${item.color}`} key={item.title} data-industry-reveal>
              <div className="industries-case-top"><span>{item.category}</span><small>{item.type}</small></div>
              <h3>{item.title}</h3><strong>{item.summary}</strong><p>{item.detail}</p>
              <div className="industries-case-metrics">{item.metrics.map((metric) => { const [value, label] = metric.split("|"); return <span key={metric}><b>{value}</b><small>{label}</small></span>; })}</div>
              <Link href={projects.length ? `/projects/${item.slug}` : "/projects#project-registry"}>View Case Study <ArrowRight size={14} /></Link>
              <span className="industries-case-watermark"><Icon size={34} aria-hidden="true" /><i>0{index + 1}</i></span>
            </article>;
          })}
        </div>
        <Link className="industries-view-projects" href="/projects">View All Projects <ArrowRight size={15} /></Link>
      </div>
    </section>
  );
}

export function IndustriesExperience({ projects, settings }: { projects: Project[]; settings: Settings }) {
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const selected = industries.find((industry) => industry.title === selectedIndustry);
  const email = settings.contactEmail || "hello@nextinnovationstech.com";
  useIndustryReveals();

  return (
    <div className="industries-page">
      <section className="industries-hero">
        <div className="industries-container">
          <div className="industries-hero-copy">
            <div className="industries-hero-text" data-industry-reveal>
              <p className="industries-pill"><span>✧</span> INDUSTRIES WE BUILD FOR</p>
              <h1>Industry Experience,<br /><span>Not Just a List</span> of Buzzwords</h1>
              <p className="industries-hero-lede">Every industry below is backed by a real shipped project — from industrial automation catalogs sold in 50+ countries to a live ride-hailing platform processing thousands of daily trips.</p>
              <dl className="industries-hero-stats">
                <div><dd>100+</dd><dt>Projects Delivered</dt></div><div><dd>24+</dd><dt>Global Markets</dt></div><div><dd>9+</dd><dt>Industries Served</dt></div><div><dd>Since 2016</dd><dt>In Business</dt></div>
              </dl>
              <div className="industries-hero-actions"><a className="industries-button industries-button-primary" href="#industry-directory">Explore Industries <ArrowRight size={16} /></a><Link className="industries-button industries-button-secondary" href="/projects">View Live Projects <ArrowUpRight size={15} /></Link></div>
            </div>
            <DeliveryRecord />
          </div>
        </div>
      </section>

      <section className="industries-directory" id="industry-directory">
        <div className="industries-container">
          <div className="industries-section-heading" data-industry-reveal><h2>9 Industries. Real Projects. Proven<br className="industries-desktop-break" /> Delivery.</h2><p>Click any industry card to see what we have actually built — proof, tags, and results included.</p></div>
          <div className="industries-grid">
            {industries.map((industry) => {
              const Icon = industry.icon;
              const active = selectedIndustry === industry.title;
              return <button type="button" className={`industries-card industries-tone-${industry.color}${active ? " is-selected" : ""}`} key={industry.title} aria-pressed={active} onClick={() => setSelectedIndustry(active ? null : industry.title)} data-industry-reveal>
                <span className="industries-card-icon"><Icon size={20} /></span><ChevronDown className="industries-card-chevron" size={15} />
                <h3>{industry.title}</h3><p>{industry.text}</p><span className="industries-card-tags">{industry.tags.map((tag) => <i key={tag}>{tag}</i>)}</span>
              </button>;
            })}
          </div>
          {selected && <div className={`industries-selected industries-tone-${selected.color}`} role="region" aria-live="polite">
            <div><span className="industries-eyebrow"><span>INDUSTRY PROOF</span></span><h3>{selected.title}</h3><p>{selected.proof}</p></div>
            <div className="industries-selected-projects"><small>RELATED PRODUCTION SYSTEMS</small><span>{selected.linked.map((project) => <i key={project}><Check size={12} />{project}</i>)}</span><Link href="/projects">Explore live projects <ArrowRight size={14} /></Link></div>
          </div>}
        </div>
      </section>

      <section className="industries-context">
        <div className="industries-container industries-context-grid">
          <div className="industries-context-copy" data-industry-reveal>
            <p className="industries-eyebrow"><span>[ WHY INDUSTRY CONTEXT MATTERS ]</span></p>
            <h2>Software Built Around How Your <span>Industry Actually Works</span></h2>
            <p>Generic software teams build generic software. Understanding the operational reality of an industry — compliance rules, workflow patterns, peak load cycles — is what makes a system that gets adopted instead of worked around.</p>
            <div className="industries-context-points">
              <article><span><ShieldCheck size={17} /></span><div><h3>Compliance Built In From Day One</h3><p>Whether HIPAA for healthcare or PCI-DSS for fintech, we architect for it from the start — not as a retrofit.</p></div></article>
              <article><span><BarChart3 size={17} /></span><div><h3>Designed for Real Usage Patterns</h3><p>We study your peak loads, edge cases, and user behaviour before proposing any architecture decisions.</p></div></article>
              <article><span><Building2 size={17} /></span><div><h3>We Will Point You to the Live Project</h3><p>Anyone can list industries. We would rather show you the actual live product. Every industry above maps to a real shipped project you can visit.</p></div></article>
            </div>
          </div>
          <div className="industries-process" data-industry-reveal>
            <div className="industries-process-heading"><span>OUR INDUSTRY DISCOVERY PROCESS</span><i><Radio size={14} /> 4 STEPS</i></div>
            {process.map((step) => { const Icon = step.icon; return <article className={`industries-process-step industries-tone-${step.color}`} key={step.number}><span className="industries-process-icon"><Icon size={19} /></span><div><small>{step.number}</small><h3>{step.title}</h3><p>{step.text}</p></div></article>; })}
          </div>
        </div>
      </section>

      <CaseStudies projects={projects} />

      <section className="industries-stack">
        <div className="industries-container">
          <div className="industries-section-heading" data-industry-reveal><p className="industries-eyebrow"><span>[ ENGINEERING STACK ]</span></p><h2>Modern Technology Across Every Industry</h2><p>Industry-appropriate technology choices — not one-size-fits-all templates.</p></div>
          <div className="industries-stack-grid">{stack.map((item) => { const Icon = item.icon; return <article className={`industries-stack-card industries-tone-${item.color}`} key={item.title} data-industry-reveal><span><Icon size={17} /></span><h3>{item.title}</h3><p>{item.tools}</p></article>; })}</div>
        </div>
      </section>

      <section className="industries-faq">
        <div className="industries-container">
          <div className="industries-section-heading" data-industry-reveal><p className="industries-eyebrow"><span>[ FAQS ]</span></p><h2>Frequently Asked Questions</h2></div>
          <div className="industries-faq-list">{questions.map((item, index) => <details className="industries-faq-item" key={item.question} data-industry-reveal><summary><span>{item.question}</span><ChevronDown size={16} /></summary><p>{item.answer}</p></details>)}</div>
        </div>
      </section>

      <section className="industries-contact">
        <div className="industries-container industries-contact-grid">
          <div className="industries-contact-copy" data-industry-reveal>
            <p className="industries-eyebrow"><span>[ TELL US WHAT YOU ARE BUILDING ]</span></p>
            <h2>Building for a Specific Industry?</h2>
            <p>Tell us your industry and the operational challenges — we will be honest about whether we are the right fit.</p>
            <ul><li><span><Check size={15} /></span>Respond within 1 business day</li><li><span><ShieldCheck size={15} /></span>All discussions are under NDA</li><li><span><Building2 size={15} /></span>100% in-house engineering team</li><li><span><Rocket size={15} /></span>No outsourcing, no freelancers</li></ul>
            <div className="industries-contact-links"><a href="https://wa.me/447944448779" target="_blank" rel="noopener noreferrer"><strong>WhatsApp:</strong> +44 7944 448779</a><a href={`mailto:${email}`}><strong>Email:</strong> {email}</a></div>
          </div>
          <div data-industry-reveal><ContactForm services={[]} variant="industry" industries={industries.map((industry) => industry.title)} /></div>
        </div>
      </section>
    </div>
  );
}
