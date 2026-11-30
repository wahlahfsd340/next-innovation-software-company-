import type { Block, Post } from "@/types";

export type BlogArtworkKind =
  | "automation"
  | "healthcare"
  | "network"
  | "growth"
  | "global"
  | "mobile"
  | "security"
  | "commerce"
  | "performance"
  | "manufacturing"
  | "guide"
  | "engineering";

export type BlogShowcaseStory = {
  post: Post;
  readMinutes: number;
  artwork: BlogArtworkKind;
};

type StoryInput = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  publishedAt: string;
  readMinutes: number;
  artwork: BlogArtworkKind;
  overview: string;
  takeaways: { title: string; description: string }[];
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function createStory(input: StoryInput): BlogShowcaseStory {
  const paragraphs = `<p>${escapeHtml(input.overview)}</p>`;
  const takeaways = input.takeaways.map((item) => `<li><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.description)}</li>`).join("");
  const body: Block[] = [
    { id: `${input.slug}-overview`, type: "heading", data: { text: "A practical overview", level: 2 } },
    { id: `${input.slug}-summary`, type: "richText", data: { html: paragraphs } },
    { id: `${input.slug}-topics`, type: "heading", data: { text: "Key ideas to consider", level: 2 } },
    { id: `${input.slug}-takeaways`, type: "richText", data: { html: `<ul>${takeaways}</ul>` } },
  ];

  return {
    readMinutes: input.readMinutes,
    artwork: input.artwork,
    post: {
      id: input.slug,
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      body,
      category: input.category,
      tags: [input.category],
      author: "Next Innovations Engineering",
      publishedAt: `${input.publishedAt}T12:00:00.000Z`,
    },
  };
}

export const blogShowcase: BlogShowcaseStory[] = [
  createStory({
    slug: "ai-automation-enterprise-operations",
    title: "Where AI Automation Saves Time Across Enterprise Operations",
    category: "Artificial Intelligence",
    excerpt: "A practical look at how connected workflows and purpose-built AI can reduce repetitive work without making operations harder to manage.",
    publishedAt: "2026-09-18",
    readMinutes: 6,
    artwork: "automation",
    overview: "The most useful automation starts with a clear operational bottleneck. Map the handoffs, data sources and approval steps first, then introduce AI where it can remove routine work while keeping people in control.",
    takeaways: [
      { title: "Map the workflow", description: "Find repeated tasks and fragile handoffs before choosing a tool." },
      { title: "Keep decisions reviewable", description: "Give teams clear checkpoints for exceptions and sensitive actions." },
      { title: "Measure the outcome", description: "Track cycle time, error rates and time returned to the team." },
    ],
  }),
  createStory({
    slug: "revenue-cycle-management-software-guide",
    title: "A Practical Guide to Modern Revenue Cycle Management Software",
    category: "Healthcare Software",
    excerpt: "Explore the systems and workflows behind reliable RCM platforms, from eligibility checks and claim edits to useful billing analytics.",
    publishedAt: "2026-09-18",
    readMinutes: 7,
    artwork: "healthcare",
    overview: "Revenue cycle software connects patient, payer and billing workflows. A dependable platform makes each step traceable, helps teams resolve exceptions early and protects sensitive information throughout the process.",
    takeaways: [
      { title: "Design for the full cycle", description: "Connect registration, eligibility, claims, remittance and follow-up." },
      { title: "Make exceptions visible", description: "Give billing teams useful queues and a clear audit history." },
      { title: "Plan for privacy", description: "Build access controls and secure data handling into the workflow." },
    ],
  }),
  createStory({
    slug: "custom-ai-automation-program",
    title: "Build vs. Buy: Planning a Custom AI Automation Program",
    category: "Artificial Intelligence",
    excerpt: "A framework for deciding when off-the-shelf tools are enough and when a connected, custom workflow is the better fit.",
    publishedAt: "2026-09-18",
    readMinutes: 6,
    artwork: "network",
    overview: "A custom AI program makes sense when important work spans systems that generic tools cannot safely coordinate. The strongest projects begin with one measurable workflow and expand only after teams trust the results.",
    takeaways: [
      { title: "Check integration needs", description: "List the systems, permissions and data boundaries involved." },
      { title: "Start with a pilot", description: "Prove value on a bounded process before broad rollout." },
      { title: "Keep a human path", description: "Plan how a person can review, correct or stop an automated action." },
    ],
  }),
  createStory({
    slug: "b2b-technology-content-that-converts",
    title: "B2B Technology Content That Turns Expertise into Qualified Leads",
    category: "Digital Marketing",
    excerpt: "Turn complex engineering knowledge into useful search content that answers real buyer questions and supports the sales journey.",
    publishedAt: "2026-09-18",
    readMinutes: 5,
    artwork: "growth",
    overview: "Technical content performs best when subject-matter experts and marketers work together. Start with the questions customers ask, explain the engineering clearly and connect each guide to a relevant next step.",
    takeaways: [
      { title: "Use expert insight", description: "Ground each page in real product, delivery or customer knowledge." },
      { title: "Match search intent", description: "Answer a specific question with clear structure and evidence." },
      { title: "Connect the journey", description: "Link useful education to related services and case studies." },
    ],
  }),
  createStory({
    slug: "building-rcm-software-with-global-teams",
    title: "Building RCM Software with Healthcare Teams in Pakistan",
    category: "Healthcare & Industry",
    excerpt: "What healthcare organizations should consider when collaborating with a distributed engineering team on billing and RCM systems.",
    publishedAt: "2026-09-18",
    readMinutes: 7,
    artwork: "global",
    overview: "Distributed product teams can support healthcare software when delivery practices are explicit. Shared documentation, secure environments and regular reviews help keep domain experts, engineers and operations aligned.",
    takeaways: [
      { title: "Share domain context", description: "Bring billing specialists into discovery and acceptance reviews." },
      { title: "Protect sensitive data", description: "Use least-privilege access and safe development environments." },
      { title: "Agree on handoffs", description: "Document ownership, support hours and escalation paths." },
    ],
  }),
  createStory({
    slug: "choose-software-development-partner-uk",
    title: "How to Choose a Software Development Partner in the UK",
    category: "Industry",
    excerpt: "A clear checklist for comparing engineering partners, reviewing delivery practices and selecting a team for your next product.",
    publishedAt: "2026-09-16",
    readMinutes: 9,
    artwork: "guide",
    overview: "A strong development partner can explain how it works, not just what it has shipped. Compare communication, technical decision-making, quality practices and post-launch ownership alongside the portfolio.",
    takeaways: [
      { title: "Ask about delivery", description: "Understand discovery, planning, testing and release routines." },
      { title: "Review relevant work", description: "Look for comparable problems and specific engineering decisions." },
      { title: "Clarify ownership", description: "Agree on maintenance, documentation and source-code access." },
    ],
  }),
  createStory({
    slug: "ride-hailing-platform-product-design",
    title: "Designing a Ride-Hailing Platform for Riders and Drivers",
    category: "Mobile Applications",
    excerpt: "A product view of the passenger, driver and operations tools that work together in a dependable ride-hailing service.",
    publishedAt: "2026-09-16",
    readMinutes: 8,
    artwork: "mobile",
    overview: "Ride-hailing products are a coordinated system, not a single app. Booking, dispatch, location updates, payments and support each need resilient flows for riders, drivers and operations staff.",
    takeaways: [
      { title: "Coordinate the roles", description: "Design connected experiences for passengers, drivers and dispatch." },
      { title: "Handle live updates", description: "Plan for location changes, reconnects and delayed events." },
      { title: "Make trips transparent", description: "Show clear status, pricing and support options at each step." },
    ],
  }),
  createStory({
    slug: "secure-access-control-connected-sites",
    title: "Building Secure Access Control for Connected Sites",
    category: "Security & Access Control",
    excerpt: "How digital access platforms can bring devices, permissions and audit trails together without losing sight of day-to-day usability.",
    publishedAt: "2026-09-16",
    readMinutes: 6,
    artwork: "security",
    overview: "Connected access systems must balance fast operations with careful control. Clear identity, device health, permission changes and event histories make it easier for teams to investigate and respond.",
    takeaways: [
      { title: "Use least privilege", description: "Give users only the access needed for their role." },
      { title: "Record important events", description: "Keep a useful history of access changes and device activity." },
      { title: "Plan for disruption", description: "Define safe behavior for offline devices and recovery." },
    ],
  }),
  createStory({
    slug: "headless-shopify-nextjs-b2b-d2c",
    title: "Headless Shopify + Next.js for B2B and D2C Commerce",
    category: "Case Study",
    excerpt: "A practical architecture for pairing a flexible storefront with commerce operations across customer types and markets.",
    publishedAt: "2026-09-16",
    readMinutes: 5,
    artwork: "commerce",
    overview: "A headless commerce setup separates the storefront from core commerce services. That flexibility is valuable when buyers need different catalogs, pricing or journeys, but it also requires careful integration and operational planning.",
    takeaways: [
      { title: "Model buyer needs", description: "Separate wholesale and retail journeys where requirements differ." },
      { title: "Protect data consistency", description: "Define how catalog, inventory and order updates move." },
      { title: "Measure storefront speed", description: "Keep content and commerce features performant across devices." },
    ],
  }),
  createStory({
    slug: "web-animation-performance-lighthouse",
    title: "How to Keep Rich Web Animation Fast and Accessible",
    category: "Case Study",
    excerpt: "A performance-minded approach to motion design that keeps interactions polished without compromising loading speed or accessibility.",
    publishedAt: "2026-09-16",
    readMinutes: 5,
    artwork: "performance",
    overview: "A high-quality web experience is more than a score. Choose motion that supports hierarchy, measure its impact on real devices, and provide reduced-motion behavior so the interface remains comfortable for everyone.",
    takeaways: [
      { title: "Animate with purpose", description: "Use motion to clarify state or guide attention, not as decoration." },
      { title: "Respect user settings", description: "Offer a calm experience when reduced motion is preferred." },
      { title: "Test real devices", description: "Watch loading, layout stability and interaction responsiveness." },
    ],
  }),
  createStory({
    slug: "cnc-manufacturing-organic-search",
    title: "Growing Organic Search for a CNC Manufacturing Business",
    category: "Case Study",
    excerpt: "A technical SEO approach to organizing manufacturing services, material information and buyer-focused landing pages.",
    publishedAt: "2026-09-03",
    readMinutes: 5,
    artwork: "manufacturing",
    overview: "Manufacturing search visibility grows from useful technical information and a clear site structure. Build pages around real capabilities, support them with accurate specifications and monitor how qualified visitors move through the site.",
    takeaways: [
      { title: "Organize service intent", description: "Give each core manufacturing process a clear destination." },
      { title: "Publish useful detail", description: "Explain materials, tolerances and production workflows accurately." },
      { title: "Review the results", description: "Track relevant queries and meaningful enquiry activity over time." },
    ],
  }),
  createStory({
    slug: "software-development-company-checklist",
    title: "A Practical Checklist for Hiring a Software Development Company",
    category: "Guides",
    excerpt: "The questions to ask about scope, team fit, security, delivery and support before committing to a software project.",
    publishedAt: "2026-08-30",
    readMinutes: 6,
    artwork: "guide",
    overview: "A good selection process reduces uncertainty before work begins. Ask potential partners to explain assumptions, show how they handle change and describe the people who will remain accountable after launch.",
    takeaways: [
      { title: "Align on outcomes", description: "Define what success means before comparing estimates." },
      { title: "Meet the delivery team", description: "Understand who makes decisions and communicates progress." },
      { title: "Plan beyond launch", description: "Discuss support, ownership and future improvements early." },
    ],
  }),
  createStory({
    slug: "nextjs-vs-create-react-app",
    title: "Next.js or Create React App: Choosing a Modern React Stack",
    category: "Engineering",
    excerpt: "A straightforward comparison of rendering, routing and deployment considerations when starting a new React application.",
    publishedAt: "2026-08-10",
    readMinutes: 5,
    artwork: "engineering",
    overview: "The right React foundation depends on the product, its rendering needs and the team's deployment model. Compare routing, server rendering, data loading and maintenance requirements before settling on a starter.",
    takeaways: [
      { title: "Choose for the product", description: "Match rendering and routing capabilities to user needs." },
      { title: "Account for operations", description: "Check hosting, build times and observability requirements." },
      { title: "Keep the toolchain current", description: "Prefer maintained frameworks and a clear upgrade path." },
    ],
  }),
];

export function getShowcaseStory(slug: string) {
  return blogShowcase.find((story) => story.post.slug === slug);
}

export function getShowcasePost(slug: string) {
  return getShowcaseStory(slug)?.post;
}

export function getArtworkForPost(slug: string): BlogArtworkKind {
  return getShowcaseStory(slug)?.artwork ?? "engineering";
}
