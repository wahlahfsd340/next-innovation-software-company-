import sanitizeHtml from "sanitize-html";
import { z } from "zod";

export const oid = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
export const slug = z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
// Internal paths or http(s) only. Blocks javascript:, data:, protocol-relative URLs.
export const safeUrl = z.string().max(500).refine((v) => /^(\/(?!\/)|https?:\/\/)/.test(v), "Use an internal path or an http(s) link");
const clean = (html: string) => sanitizeHtml(html, {
  allowedTags: ["p", "br", "strong", "em", "ul", "ol", "li", "a", "h2", "h3", "blockquote", "code"],
  allowedAttributes: { a: ["href", "rel", "target"] }, allowedSchemes: ["http", "https", "mailto"],
  transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }) },
});
const id = z.string().min(1).max(64);
export const block = z.discriminatedUnion("type", [
  z.object({ id, type: z.literal("heading"), data: z.object({ text: z.string().max(200), level: z.union([z.literal(1), z.literal(2), z.literal(3)]) }).strict() }).strict(),
  z.object({ id, type: z.literal("richText"), data: z.object({ html: z.string().max(20000).transform(clean) }).strict() }).strict(),
  z.object({ id, type: z.literal("image"), data: z.object({ mediaId: oid, alt: z.string().max(200), caption: z.string().max(300).optional() }).strict() }).strict(),
  z.object({ id, type: z.literal("button"), data: z.object({ label: z.string().max(60), href: safeUrl, style: z.string().max(30).optional() }).strict() }).strict(),
  z.object({ id, type: z.literal("featureGrid"), data: z.object({ items: z.array(z.object({ title: z.string().max(100), description: z.string().max(400), icon: z.string().max(40).optional() }).strict()).max(24) }).strict() }).strict(),
  z.object({ id, type: z.literal("metrics"), data: z.object({ items: z.array(z.object({ label: z.string().max(80), value: z.string().max(40) }).strict()).max(12) }).strict() }).strict(),
]);
export const seo = z.object({ title: z.string().max(70).optional(), description: z.string().max(200).optional(), canonicalUrl: z.string().url().optional(), ogImage: oid.optional(), noIndex: z.boolean().optional() }).strict();
const blocks = z.array(block).max(60);
const social = z.array(z.object({ platform: z.string().max(30), url: safeUrl }).strict()).max(15).default([]);
const strs = z.array(z.string().max(120)).max(40).default([]);

export const pageZ = z.object({ title: z.string().min(1).max(160), slug, template: z.string().max(40).default("default"), sections: blocks.default([]), seo: seo.default({}) }).strict();
export const serviceZ = z.object({
  title: z.string().min(1).max(160), slug, category: z.object({ id: z.string().max(64), title: z.string().max(100), slug }).strict(),
  excerpt: z.string().max(400).default(""), description: blocks.default([]), features: strs, technologies: strs, icon: z.string().max(40).optional(),
  image: oid.optional(), ctaLabel: z.string().max(60).optional(), ctaHref: safeUrl.optional(), seo: seo.default({}), order: z.number().int().default(0),
}).strict();
export const faqZ = z.object({ question: z.string().min(1).max(300), answer: z.string().min(1).max(3000), category: z.string().max(60).optional(), order: z.number().int().default(0) }).strict();
export const teamZ = z.object({ name: z.string().min(1).max(100), role: z.string().min(1).max(100), bio: z.string().max(1500).optional(), portrait: oid.optional(), socialLinks: social, department: z.string().max(60).optional(), experience: z.string().max(16).optional(), skills: z.array(z.string().max(60)).max(12).default([]), order: z.number().int().default(0) }).strict();
export const projectZ = z.object({
  title: z.string().min(1).max(160), slug, industry: z.string().max(80).default(""), summary: z.string().max(600).default(""), challenge: z.string().max(3000).default(""),
  solution: z.string().max(3000).default(""), outcomes: strs, technologies: strs, coverImage: oid.optional(), gallery: z.array(oid).max(30).default([]), featured: z.boolean().default(false), seo: seo.default({}),
}).strict();

export const passwordPolicy = z.string().min(12).max(128).regex(/[a-z]/, "Add a lowercase letter").regex(/[A-Z]/, "Add an uppercase letter").regex(/\d/, "Add a number");

export const postZ = z.object({
  title: z.string().min(1).max(160), slug, excerpt: z.string().max(400).default(""), body: blocks.default([]), category: z.string().max(60).default(""),
  tags: strs, author: z.string().max(100).default(""), coverImage: oid.optional(), seo: seo.default({}),
}).strict();
export const testimonialZ = z.object({
  quote: z.string().min(1).max(800), author: z.string().min(1).max(100), role: z.string().max(100).optional(), company: z.string().max(100).optional(),
  avatar: oid.optional(), order: z.number().int().default(0),
}).strict();
