import Link from "next/link";
import {
  ArrowDown, ArrowRight, BadgeCheck, BrainCircuit, BriefcaseBusiness, Check, ChevronRight,
  Cloud, Code2, Compass, Cpu, Database, Globe2, Heart, Layers3, LockKeyhole,
  Mail, Rocket, ShieldCheck, Sparkles, Star, Workflow, Zap,
} from "lucide-react";
import type { Faq, Post, Project, Service, Settings, Testimonial } from "@/types";
import { HomeHeroAtmosphere } from "@/components/HomeHeroAtmosphere";
import { HomeScrollMotion } from "@/components/HomeScrollMotion";
import { HomeCaseSlider } from "@/components/HomeCaseSlider";
import { HomeFlowChart } from "@/components/HomeFlowChart";
import { ProjectCard, PostCard, TestimonialCard } from "@/components/Cards";
import { CinematicPreloader, PremiumMotion } from "@/components/PremiumMotion";

const audiences = [
  { icon: Rocket, title: "Startup Founders", text: "Turn a promising idea into an MVP and get to market with experienced technical partners." },
  { icon: Code2, title: "Product Teams", text: "Add experienced engineers to your roadmap and keep important product work moving." },
  { icon: Cpu, title: "CTOs & Tech Leads", text: "Extend your engineering capacity without the wait and overhead of building another team." },
  { icon: Workflow, title: "Growing Businesses", text: "Replace repetitive processes with dependable software and practical automation." },
];

const metrics = [
  { value: "8+", label: "YEARS IN MARKET" },
  { value: "100+", label: "DELIVERED PROJECTS" },
  { value: "100+", label: "HAPPY CLIENTS" },
  { value: "15+", label: "GLOBAL MARKETS" },
  { value: "35+", label: "SERVING INDUSTRIES" },
];

const markets = [
  { code: "US", flag: "us", name: "United States", timezone: "EST / PST", offer: "AI agents, SaaS & dedicated engineering", services: ["AI & LLM Integrations", "SaaS Platforms", "Staff Augmentation"], tone: "blue" },
  { code: "UK", flag: "gb", name: "United Kingdom", timezone: "GMT / BST", offer: "Custom software, CRM & automation", services: ["Enterprise Software", "CRM Development", "Workflow Automation"], tone: "ice" },
  { code: "UAE", flag: "ae", name: "United Arab Emirates", timezone: "GST (UTC+4)", offer: "AI transformation & enterprise systems", services: ["Digital Transformation", "AI Automation", "ERP Systems"], tone: "violet" },
  { code: "EU", flag: "eu", name: "Europe", timezone: "CET / CEST", offer: "SaaS, cloud & e-commerce", services: ["SaaS Engineering", "Cloud Migration", "E-Commerce Platforms"], tone: "mint" },
];

const partners = ["Google Cloud", "AWS Partner", "Vercel", "OpenAI", "Supabase", "Flutter Global", "Shopify Plus"];

const engineeringStandards = [
  { icon: Star, title: "Senior-Led", detail: "No Outsourced Freelancers", color: "violet" },
  { icon: ShieldCheck, title: "Sprint-Based", detail: "Milestone-Driven Delivery", color: "mint" },
  { icon: Globe2, title: "15+ Nations", detail: "Global Client Footprint", color: "blue" },
  { icon: Zap, title: "Rated 5.0 ★", detail: "Clutch & GoodFirms Reviews", color: "ice" },
];

const differentiators = [
  { icon: Compass, title: "Industry Expertise", text: "Experience across diverse industries, from digital products to complex business operations." },
  { icon: Heart, title: "Client-Centric Approach", text: "We understand your goals and constraints before we recommend a solution." },
  { icon: BadgeCheck, title: "Results-Driven Delivery", text: "Clear milestones, visible progress and useful outcomes—not activity for its own sake." },
  { icon: LockKeyhole, title: "100% IP Ownership", text: "Your product, source code and commercial rights stay yours." },
];

const technologies = [
  { name: "TypeScript", category: "FRONTEND", symbol: "TS", detail: "Strict typing" },
  { name: "Tailwind CSS", category: "FRONTEND", symbol: "✳", detail: "Modern UI" },
  { name: "Flutter", category: "MOBILE", symbol: "◈", detail: "iOS & Android" },
  { name: "React Native", category: "MOBILE", symbol: "RN", detail: "Cross-platform" },
  { name: "Swift (iOS)", category: "MOBILE", symbol: "S", detail: "Native iOS" },
  { name: "Kotlin", category: "MOBILE", symbol: "K", detail: "Native Android" },
  { name: "Google Cloud", category: "CLOUD & DEVOPS", symbol: "GC", detail: "GKE & Cloud Run" },
  { name: "Node.js", category: "BACKEND", symbol: "N", detail: "Async event loop" },
  { name: "Python / FastAPI", category: "BACKEND", symbol: "Py", detail: "High-speed APIs" },
  { name: "Golang", category: "BACKEND", symbol: "Go", detail: "Distributed systems" },
  { name: "Django", category: "BACKEND", symbol: "Dj", detail: "Robust ORM & auth" },
  { name: "PostgreSQL", category: "DATABASE", symbol: "PG", detail: "Relational data" },
];

const fallbackProjects = [
  { tag: "GLOBAL CREATIVE & DIGITAL AGENCY", title: "MorThinks", type: "Web experience", detail: "An immersive agency portfolio designed to feel fast, polished and effortless to explore.", style: "project-one" },
  { tag: "URBAN MOBILITY & RIDE-HAILING", title: "HolaRide Passenger App", type: "Mobile app", detail: "A connected passenger experience for dependable live ride dispatch and journeys.", style: "project-two" },
  { tag: "ENGINEERING & GLOBAL SUPPLY CHAIN", title: "LaiNexus Corporate Portal", type: "Enterprise portal", detail: "A clear digital front door for a global manufacturing and services business.", style: "project-three" },
];

const deliverySteps = [
  { number: "01", icon: Compass, title: "Discovery Call", text: "A focused conversation to understand your goals, technology and business requirements." },
  { number: "02", icon: BriefcaseBusiness, title: "Proposal & Scope", text: "A clear scope, delivery plan and milestones—agreed together before the build." },
  { number: "03", icon: Layers3, title: "Architecture & Build", text: "Senior engineers shape the system and deliver in small, reviewable iterations." },
  { number: "04", icon: Check, title: "QA & Review", text: "Thorough testing, your feedback and a careful review before release." },
  { number: "05", icon: Rocket, title: "Launch & Support", text: "A considered launch, a useful handover and help as your product evolves." },
];

const fallbackFaqs = [
  { id: "pricing", question: "How does your pricing work, and are there any hidden costs?", answer: "We agree on scope, deliverables and milestones before work begins. You can review progress at each stage, so there are no surprise costs." },
  { id: "timeline", question: "How fast can we start, and what is your delivery turnaround?", answer: "After an initial discovery conversation, we confirm availability and a practical delivery plan around your needs." },
  { id: "ownership", question: "Do I completely own the source code, database and intellectual property?", answer: "Yes. Your project is built for your ownership, and source code and agreed deliverables are handed over to you." },
  { id: "confidentiality", question: "Will you sign a Non-Disclosure Agreement before we discuss details?", answer: "We are happy to sign an NDA before you share sensitive project details." },
  { id: "communication", question: "How will I track progress and communicate with the team?", answer: "We work in visible milestones, share regular updates and review working software with you throughout delivery." },
  { id: "support", question: "What happens after our product goes live?", answer: "We provide a handover and can discuss ongoing maintenance and support to suit your product and team." },
];

function SectionHeading({ eyebrow, title, highlight, text }: { eyebrow: string; title: string; highlight?: string; text?: string }) {
  return (
    <div className="home-section-heading" data-home-reveal>
      <p className="home-eyebrow"><span className="home-eyebrow-dot" />{eyebrow}</p>
      <h2>{title}{highlight && <> <span className="home-gradient-text">{highlight}</span></>}</h2>
      {text && <p className="home-section-copy">{text}</p>}
    </div>
  );
}

function HomeFaq({ items }: { items: Faq[] }) {
  const faqs = items.length ? items.slice(0, 6) : fallbackFaqs;
  return (
    <section className="home-faq-section home-shell">
      <SectionHeading eyebrow="CLEAR ANSWERS, ZERO GUESSWORK" title="Frequently Addressed" highlight="Questions & Guarantees" text="The details that help you decide whether we are the right engineering partner." />
      <div className="home-faq-list">
        {faqs.map((faq, index) => <details className="home-faq-item" key={`${faq.question}-${index}`} data-home-reveal>
          <summary><span><small>{["PRICING & CONTRACTS", "TIMELINE & VELOCITY", "GUARANTEES & OWNERSHIP", "CONFIDENTIALITY", "COMMUNICATION & TRANSPARENCY", "POST-LAUNCH SUPPORT"][index]}</small>{faq.question}</span><span className="home-faq-toggle"><ChevronRight size={17} /></span></summary>
          <p>{faq.answer}</p>
        </details>)}
      </div>
      <div className="home-faq-help" data-home-reveal><div><strong>Have a specific question not covered here?</strong><span>Talk directly with a member of our team.</span></div><Link href="/contact">Ask our team <ArrowRight size={16} /></Link></div>
    </section>
  );
}

export function HomeExperience({
  headline, introHtml, settings, services, projects, faqs, testimonials, posts, lang,
}: {
  headline: string;
  introHtml?: string;
  settings: Settings;
  services: Service[];
  projects: Project[];
  faqs: Faq[];
  testimonials: Testimonial[];
  posts: Post[];
  lang: string;
}) {
  const cta = settings.headerCta ?? { label: "Start Your Project", href: "/contact" };
  const serviceItems = services.slice(0, 6);
  const techNames = [...new Set(services.flatMap((service) => service.technologies ?? []))];
  const faqItems = faqs.length ? faqs : fallbackFaqs;

  return (
    <div className="home-page">
      <CinematicPreloader />
      <PremiumMotion />
      <HomeScrollMotion />
      <section className="home-hero">
        <div className="home-shell home-hero-inner">
          <div className="home-rating" data-home-reveal>
            <div className="home-rating-avatars">
              <img src="/about/talha%20team.avif" alt="" />
              <img src="/about/saad.avif" alt="" />
              <img src="/about/team-khuram-hd.avif" alt="" />
              <img src="/about/team-hoorain.avif" alt="" />
            </div>
            <span className="home-rating-stars" aria-label="5 out of 5 stars"><Star /><Star /><Star /><Star /><Star /></span>
            <span><strong>100+ Happy Clients</strong><small>5.0 Rating</small></span>
          </div>
          <p className="home-hero-label" data-home-reveal><Globe2 size={15} /> GLOBAL SOFTWARE ENGINEERING PARTNER</p>
          {headline === "We Engineer Digital Products That Move Businesses Forward."
            ? <h1 data-home-reveal>We Engineer Digital Products<br />That <span className="home-gradient-text">Move Businesses Forward.</span></h1>
            : <h1 data-home-reveal>{headline}</h1>}
          {introHtml
            ? <div className="home-hero-description" data-home-reveal dangerouslySetInnerHTML={{ __html: introHtml }} />
            : <p className="home-hero-description" data-home-reveal>From ambitious startup ideas to complex enterprise systems — we design, engineer and scale AI · SaaS · Mobile · Cloud solutions that solve real business challenges. Trusted by clients across the USA, UK, UAE &amp; Europe.</p>}
          <div className="home-hero-actions" data-home-reveal>
            <Link href={cta.href} className="home-button home-button-primary"><Rocket size={16} />{cta.label}<ArrowRight size={16} /></Link>
            <Link href="/projects" className="home-button home-button-glass">Explore Our Work<ArrowRight size={16} /></Link>
          </div>
          <div className="home-hero-promises" data-home-reveal>
            <span><BadgeCheck size={15} /> Senior-led engineering</span><i />
            <span><ShieldCheck size={15} /> Transparent delivery</span><i />
            <span><LockKeyhole size={15} /> Client-owned code</span>
          </div>

          <div className="home-hero-tabs" data-home-reveal>
            <a className="is-active" href="/services/custom-software"><Code2 size={15} />Full-Stack Web &amp; SaaS</a>
            <a href="/services/ai-automation"><BrainCircuit size={15} />Custom AI Agents &amp; LLMs</a>
            <a href="/services/mobile-apps"><Cpu size={15} />Mobile App Engineering</a>
            <a href="/services"><ShieldCheck size={15} />Enterprise ERP &amp; Billing</a>
          </div>

          <div className="home-showcase" data-home-reveal>
            <div className="home-showcase-glow" />
            <HomeHeroAtmosphere />
            <div className="home-code-window">
              <div className="home-code-titlebar"><span className="home-window-dots"><i /><i /><i /></span><span className="home-code-file"><Code2 size={13} /> ProductStudio.tsx</span><span className="home-code-status"><i /> ready</span></div>
              <div className="home-code-body">
                <div className="home-code-line"><small>01</small><span className="home-code-comment">// A clear plan. A thoughtful build.</span></div>
                <div className="home-code-line"><small>02</small><span><b>const</b> product = <em>await</em> team.discover(&amp;goals);</span></div>
                <div className="home-code-line"><small>03</small><span><b>const</b> experience = design(product);</span></div>
                <div className="home-code-line"><small>04</small><span><b>await</b> engineering.build(experience);</span></div>
                <div className="home-code-line"><small>05</small><span><b>return</b> launch.withConfidence();</span></div>
                <div className="home-terminal"><span>›</span> product.status <b>“Ready to grow”</b><i>●</i></div>
              </div>
            </div>
            <div className="home-phone">
              <div className="home-phone-notch" />
              <div className="home-phone-top"><span>9:41</span><span>● ● ▰</span></div>
              <div className="home-phone-logo"><span>N</span><span className="home-phone-wordmark"><strong>NEXT INNOVATIONS</strong><small>SOFTWARE COMPANY</small></span></div>
              <span className="home-phone-kicker">LIVE MOBILE VIEW</span>
              <strong>Build.<br />Launch.<br /><span>Scale.</span></strong>
              <p>Custom AI agents, SaaS &amp; mobile apps.</p>
              <div className="home-phone-widget"><Code2 size={13} /><span>Next.js · React · TypeScript</span></div>
              <span className="home-phone-button">Start Your Project <ArrowRight size={12} /></span>
            </div>
            <div className="home-float-card home-float-card-top"><span><Zap size={14} /></span><div><strong>Thoughtful engineering</strong><small>From discovery to delivery</small></div></div>
            <div className="home-float-card home-float-card-bottom"><span className="home-live-dot" /><div><strong>Made for what’s next</strong><small>Flexible. Human. Built to last.</small></div></div>
          </div>
          <a className="home-scroll-cue" href="#capabilities" aria-label="Scroll to explore our capabilities">
            <span>SCROLL TO EXPLORE</span><ArrowDown size={14} />
          </a>
        </div>
      </section>

      <section className="home-audience-section home-shell" id="capabilities">
        <SectionHeading eyebrow="TAILORED ENGINEERING PARTNERSHIPS" title="Built for Teams That Need to Move Faster" text="Whether you are launching your first MVP or scaling an established platform, our engineers work alongside you." />
        <div className="home-audience-grid">
          {audiences.map((item, index) => { const Icon = item.icon; return <article className={`home-audience-card home-accent-${index + 1}`} key={item.title} data-home-reveal><span className="home-icon-box"><Icon size={20} /></span><h3>{item.title}</h3><p>{item.text}</p></article>; })}
        </div>
        <HomeFlowChart metrics={metrics} />
      </section>

      <section className="home-markets-section">
        <div className="home-shell">
          <SectionHeading eyebrow="INTERNATIONAL MARKETS WE SERVE" title="Built for Global Businesses" text="We don't run identical campaigns in every country. Each market gets tailored solutions, relevant case studies and timezone-matched support." />
          <div className="home-market-grid">
            {markets.map((market) => <article className={`home-market-card home-market-${market.tone}`} key={market.code} data-home-reveal>
              <div className="home-market-heading"><span className={`fi fi-${market.flag} fis`} aria-hidden="true" /><span className="home-market-region">{market.code}</span><span className="home-market-time">{market.timezone}</span></div>
              <h3>{market.name}</h3><p>{market.offer}</p>
              <ul>{market.services.map((service) => <li key={service}><Check size={14} />{service}</li>)}</ul>
              <Link href="/contact">Talk to us <ChevronRight size={15} /></Link>
            </article>)}
          </div>
        </div>
      </section>

      <section className="home-story-section home-shell">
        <div className="home-story-art" data-home-reveal>
          <div className="home-story-image home-story-image-large"><img src="/about/why-us-founders.avif" alt="Next Innovations founders" loading="lazy" /></div>
          <div className="home-story-image home-story-image-small"><img src="/about/team1.avif" alt="The Next Innovations team" loading="lazy" /></div>
          <div className="home-story-world"><Globe2 size={25} /><span>24+ GLOBAL MARKETS</span><i /><i /><i /><i /></div>
          <span className="home-story-orbit home-story-orbit-one" /><span className="home-story-orbit home-story-orbit-two" />
        </div>
        <div className="home-story-copy" data-home-reveal>
          <p className="home-eyebrow"><span className="home-eyebrow-dot" />ABOUT NEXT INNOVATIONS</p>
          <h2>Your Brand Builders in the <span className="home-gradient-text">Digital Age.</span></h2>
          <p>Founded in 2016, Next Innovations is a global software engineering partner serving ambitious businesses in the USA, UK, UAE and Europe with AI, SaaS, mobile and enterprise software solutions.</p>
          <div className="home-story-badges"><span><Globe2 size={14} />24+ Global Markets</span><span><Check size={14} />100% In-House Engineers</span></div>
          <Link className="home-inline-link" href="/about">About Next Innovations <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="home-partners">
        <div className="home-shell">
          <p>BUILT WITH A MODERN, SCALABLE TECH STACK — LEVERAGING PROVEN TECHNOLOGIES TO DELIVER FAST, RELIABLE, HIGH-PERFORMING DIGITAL PRODUCTS.</p>
          <div className="home-partner-track" aria-label="Technology partners">{[...partners, ...partners].map((partner, index) => <span key={`${partner}-${index}`}><i />{partner}</span>)}</div>
        </div>
      </section>

      <section className="home-services-section home-shell">
        <SectionHeading eyebrow="CORE CAPABILITIES · FLAGSHIP DELIVERY" title="Software Engineering That Powers" highlight="Global Growth" text="From a focused product feature to a full platform, bring the right skills together around the result you need." />
        <div className="home-services-layout">
          <div className="home-service-list">
            {(serviceItems.length ? serviceItems : []).map((service, index) => {
              const icons = [BrainCircuit, Code2, Cpu, Cloud, Layers3, Sparkles];
              const Icon = icons[index % icons.length];
              return <article className="home-service-card home-service-flip" key={service.id} data-home-reveal tabIndex={0}>
                <div className="home-service-flipper">
                  <div className="home-service-face home-service-front">
                    <div className="home-service-index">0{index + 1} / 0{Math.max(serviceItems.length, 6)}</div>
                    <span className="home-icon-box"><Icon size={19} /></span><p>{service.category.title}</p>
                    <h3>{service.title}</h3><p className="home-service-summary">{service.excerpt}</p>
                    <span className="home-service-flip-cue">View details <ChevronRight size={13} /></span>
                  </div>
                  <div className="home-service-face home-service-back">
                    <p>TECHNOLOGIES</p>
                    <div className="home-service-tags">{service.technologies?.slice(0, 6).map((tag) => <span key={tag}>{tag}</span>)}</div>
                    {service.features?.length ? <><p>KEY CAPABILITIES</p><ul>{service.features.slice(0, 4).map((feature) => <li key={feature}><Check size={13} />{feature}</li>)}</ul></> : null}
                    <Link href={`/services/${service.slug}`}>Explore solution <ArrowRight size={14} /></Link>
                  </div>
                </div>
              </article>;
            })}
            <aside className="home-service-console" data-home-reveal tabIndex={0} aria-label="Engineering partnership overview">
              <div className="home-console-top"><span className="home-window-dots"><i /><i /><i /></span><span>engineering.partnership</span><span className="home-console-live"><i />LIVE</span></div>
              <span className="home-console-collapsed-label" aria-hidden="true">Engineering</span>
              <div className="home-console-metrics"><span><BrainCircuit size={17} /><small>AI &amp; AUTOMATION</small><strong>Practical by design</strong></span><span><Cloud size={17} /><small>CLOUD FOUNDATIONS</small><strong>Ready to scale</strong></span><span><ShieldCheck size={17} /><small>QUALITY ENGINEERING</small><strong>Built with care</strong></span></div>
              <div className="home-console-code"><p><span>›</span> engineering.discover(project)</p><p><i /> Goals aligned <strong>done</strong></p><p><i /> Plan reviewed <strong>done</strong></p><p><i /> Build in progress <strong>active</strong></p></div>
              <div className="home-console-footer"><span>PRODUCT · DESIGN · ENGINEERING</span><span>EST. 2016</span></div>
            </aside>
          </div>
        </div>
        <div className="home-services-link"><span>Need a particular discipline?</span><Link href="/services">Explore all engineering services <ArrowRight size={15} /></Link></div>
      </section>

      <section className="home-values-section">
        <div className="home-shell">
          <SectionHeading eyebrow="WHY CHOOSE NEXT INNOVATIONS" title="Engineering the Future with" highlight="Next Innovations" text="We bring thoughtful engineering, clear communication and a partnership mindset to the work." />
          <div className="home-value-grid">
            {differentiators.map((item, index) => { const Icon = item.icon; return <article className={`home-value-card home-value-${index + 1}`} key={item.title} data-home-reveal><span className="home-icon-box"><Icon size={20} /></span><small>0{index + 1} / OUR APPROACH</small><h3>{item.title}</h3><p>{item.text}</p></article>; })}
          </div>
          <div className="home-standards-grid">{engineeringStandards.map((item) => { const Icon = item.icon; return <div className={`home-standard home-standard-${item.color}`} key={item.title} data-home-reveal><span><Icon size={18} /></span><div><strong>{item.title}</strong><small>{item.detail}</small></div></div>; })}</div>
        </div>
      </section>

      <section className="home-industries-section home-shell">
        <SectionHeading eyebrow="BUILT AROUND YOUR BUSINESS" title="Technology for the Work" highlight="That Matters." text="We partner with teams across industries to make complex workflows clearer, faster and more useful." />
        <div className="home-industry-cloud" data-home-reveal>
          {["Artificial Intelligence", "Healthcare & RCM", "SaaS & Enterprise", "E-Commerce", "Financial Services", "Education", "Logistics & Mobility", "Professional Services", "Manufacturing", "Local Business"].map((item, index) => <Link key={item} href="/industries" className={index % 3 === 0 ? "is-featured" : ""}><span>{index < 3 ? <Sparkles size={14} /> : <ChevronRight size={13} />}</span>{item}</Link>)}
        </div>
      </section>

      <section className="home-tech-section">
        <div className="home-shell">
          <SectionHeading eyebrow="FUTURE-PROOF ENGINEERING STACK" title="Technologies We" highlight="Master" text="We choose tools to fit the product, team and long-term needs—not just the trend of the moment." />
          <div className="home-tech-marquee" aria-label="Technology stack">
            <span className="home-tech-chain-node" aria-hidden="true" />
            <div className="home-tech-marquee-track">
              {[...technologies, ...technologies].map((tech, index) => <article className={`home-tech-card home-tech-tone-${index % 4}`} key={`${tech.name}-${index}`}><div className="home-tech-card-top"><span>{tech.symbol}</span><small>{tech.category}</small></div><h3>{tech.name}</h3><p>{tech.detail}</p><div className="home-tech-card-footer"><span>Production-ready</span><i>Expert</i></div></article>)}
            </div>
          </div>
          {techNames.length > 0 && <div className="home-real-stack" data-home-reveal><span>ALSO IN OUR PROJECT STACK</span><div>{techNames.slice(0, 16).map((tech) => <span key={tech}>{tech}</span>)}</div></div>}
        </div>
      </section>

      <section className="home-case-section home-shell" id="portfolio">
        <SectionHeading eyebrow="REAL PRODUCTION PROOF" title="Flagship Case Studies &" highlight="Live Deliveries" text="Explore the products and platforms shaped by thoughtful engineering and close collaboration." />
        <HomeCaseSlider>
          {projects.length > 0
            ? projects.slice(0, 5).map((project) => <ProjectCard key={project.id} p={project} more="Explore case study" />)
            : fallbackProjects.map((project) => <article className={`home-case-card ${project.style}`} key={project.title}>
              <div className="home-case-art"><span>{project.type}</span><div className="home-case-browser"><i /><i /><i /><div className="home-case-preview"><span>{project.title}</span><small>Digital product · Thoughtfully engineered</small><b><ArrowRight size={14} /></b></div></div></div>
              <div className="home-case-meta"><span>{project.tag}</span><span className="home-case-status"><i /> CASE STUDY</span></div><h3>{project.title}</h3><p>{project.detail}</p><Link href="/contact">Discuss a similar project <ArrowRight size={14} /></Link>
            </article>)}
        </HomeCaseSlider>
        <div className="home-case-footer"><span>Have a product idea of your own?</span><Link href="/projects">Explore our work <ArrowRight size={15} /></Link></div>
      </section>

      <section className="home-testimonial-section home-shell">
        <SectionHeading eyebrow="WHAT PARTNERSHIP FEELS LIKE" title="Built for Long-Term" highlight="Partnerships." text="The best work happens when the team, goals and communication all stay aligned." />
        {testimonials.length > 0
          ? <div className="home-testimonial-grid">{testimonials.slice(0, 3).map((testimonial) => <TestimonialCard key={testimonial.id} t={testimonial} />)}</div>
          : <div className="home-proof-grid">{[
              { icon: BrainCircuit, title: "AI & Cloud Engineering", text: "Production-minded software and AI systems designed around real workflows.", tag: "Built for production scale" },
              { icon: Database, title: "Healthcare & Data Systems", text: "Thoughtful automation for complex information and business-critical operations.", tag: "Privacy considered by design" },
              { icon: Cpu, title: "Mobile & Connected Products", text: "Useful apps and integrations engineered for real people and real-world usage.", tag: "Designed for everyday use" },
              { icon: Layers3, title: "Enterprise Platforms", text: "Reliable digital foundations that help growing teams work with more clarity.", tag: "Senior engineering team" },
            ].map((item, index) => { const Icon = item.icon; return <article className="home-proof-card" key={item.title} data-home-reveal><div className="home-proof-card-heading"><Icon size={18} /><span>{item.title}</span><small>0{index + 1}</small></div><h3>{item.text}</h3><p>We work with your team to shape a clear approach, review progress often and make the result easier to own.</p><span className="home-proof-tag"><Zap size={12} />{item.tag}</span></article>; })}</div>}
      </section>

      {posts.length > 0 && <section className="home-blog-section home-shell">
        <SectionHeading eyebrow="IDEAS & ENGINEERING NOTES" title="Latest from the" highlight="Engineering Blog" />
        <div className="home-blog-grid">{posts.slice(0, 3).map((post) => <PostCard key={post.id} p={post} more="Read article" lang={lang} />)}</div>
      </section>}

      <HomeFaq items={faqItems} />

      <section className="home-process-section home-shell">
        <SectionHeading eyebrow="HOW WE DELIVER" title="From Discovery to" highlight="Launch." text="A structured, transparent delivery process that keeps you informed and in control—from the first conversation to live product." />
        <div className="home-process-grid">{deliverySteps.map((step) => { const Icon = step.icon; return <article className={`home-process-card home-process-${step.number}`} key={step.number} data-home-reveal><Icon size={26} /><small>STEP {step.number}</small><h3>{step.title}</h3><p>{step.text}</p></article>; })}</div>
      </section>

      <section className="home-final-cta home-shell" data-home-reveal>
        <div className="home-final-cta-glow" />
        <div className="home-final-cta-inner">
          <p className="home-eyebrow"><span className="home-eyebrow-dot" />GLOBAL SOFTWARE ENGINEERING PARTNER</p>
          <h2>Ready to Build Something<br /><span className="home-gradient-text">That Actually Works?</span></h2>
          <p>Whether you have a startup idea, a product that needs rethinking, or an enterprise challenge—let’s start with an honest conversation.</p>
          <div className="home-hero-actions"><Link href={cta.href} className="home-button home-button-primary">Book a Project Conversation <ArrowRight size={16} /></Link><a className="home-button home-button-glass" href={`mailto:${settings.contactEmail ?? "hello@nextinnovationstech.com"}`}><Mail size={15} />Email our team</a></div>
          <div className="home-final-points"><span><Check size={14} />Clear next steps</span><span><Check size={14} />No pressure</span><span><Check size={14} />Your code stays yours</span></div>
        </div>
      </section>
    </div>
  );
}
