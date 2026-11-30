import { HomeExperience } from "@/components/HomeExperience";
import { getFaqs, getLang, getPage, getPosts, getProjects, getServices, getSettings, getTestimonials } from "@/lib/api";
import type { Block } from "@/types";

const STARTER_HEADLINE = "Software, automation and AI built around how your business actually works";
const STARTER_INTRO = "<p>We design, build and run custom software: web platforms, mobile apps, automation and AI features. Every engagement starts with understanding the problem, not the technology.</p>";
const HOMEPAGE_HEADLINE = "We Engineer Digital Products That Move Businesses Forward.";

export default async function Home() {
  const [page, services, faqs, settings, lang, projects, testimonials, posts] = await Promise.all([
    getPage("home").catch(() => null), getServices(), getFaqs(), getSettings(), getLang(), getProjects(true), getTestimonials(), getPosts(3),
  ]);
  const sections: Block[] = page?.sections ?? [];
  const cmsHeadline = sections.find((block) => block.type === "heading" && block.data.level === 1);
  const cmsIntro = sections.find((block) => block.type === "richText");
  const headline = cmsHeadline?.type === "heading" && cmsHeadline.data.text !== STARTER_HEADLINE
    ? cmsHeadline.data.text
    : HOMEPAGE_HEADLINE;
  const introHtml = cmsIntro?.type === "richText" && cmsIntro.data.html !== STARTER_INTRO ? cmsIntro.data.html : undefined;

  return <HomeExperience
    headline={headline}
    introHtml={introHtml}
    settings={settings}
    services={services}
    projects={projects}
    faqs={faqs}
    testimonials={testimonials}
    posts={posts}
    lang={lang}
  />;
}
