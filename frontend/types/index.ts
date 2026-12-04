// Mirrors the backend DTOs (backend/src/schemas.ts and backend/src/content.ts).
export type Media = { id: string; url: string; alt: string; width?: number; height?: number };
export type NavItem = { id: string; label: string; href: string; type: "internal" | "external" | "page"; target: "_self" | "_blank"; visible: boolean; order: number; children: NavItem[] };
export type Block =
  | { id: string; type: "heading"; data: { text: string; level: 1 | 2 | 3 } }
  | { id: string; type: "richText"; data: { html: string } }
  | { id: string; type: "image"; data: { mediaId: string; alt: string; caption?: string; media?: Media } }
  | { id: string; type: "button"; data: { label: string; href: string; style?: string } }
  | { id: string; type: "featureGrid"; data: { items: { title: string; description: string; icon?: string }[] } }
  | { id: string; type: "metrics"; data: { items: { label: string; value: string }[] } };
export type Seo = { title?: string; description?: string; canonicalUrl?: string; ogImage?: string; noIndex?: boolean };
export type Page = { id: string; title: string; slug: string; sections: Block[]; seo?: Seo; updatedAt?: string };
export type Office = { label: string; city: string; country: string; address?: string; phone?: string; email?: string; image?: Media };
export type Settings = {
  siteName: string; logo?: Media; favicon?: Media; contactEmail?: string; phoneNumbers?: { label?: string; value: string }[]; offices: Office[];
  socialLinks: { platform: string; url: string }[]; headerCta?: { label: string; href: string }; footerDescription?: string;
};
export type Service = {
  id: string; title: string; slug: string; category: { id: string; title: string; slug: string }; excerpt: string;
  description?: Block[]; features?: string[]; technologies?: string[]; image?: Media; ctaLabel?: string; ctaHref?: string; seo?: Seo; order?: number; updatedAt?: string;
};
export type Faq = { id: string; question: string; answer: string; category?: string };
export type Project = {
  id: string; title: string; slug: string; industry: string; summary: string; challenge: string; solution: string; outcomes: string[]; technologies: string[];
  coverImage?: Media; gallery: Media[]; featured: boolean; seo?: Seo; publishedAt?: string; updatedAt?: string;
};
export type TeamMember = { id: string; name: string; role: string; bio?: string; portrait?: Media; socialLinks: { platform: string; url: string }[]; department?: string; experience?: string; skills?: string[]; order?: number };
export type Post = {
  id: string; title: string; slug: string; excerpt: string; body: Block[]; category: string; tags: string[]; author: string; coverImage?: Media; seo?: Seo; publishedAt?: string; updatedAt?: string;
};
export type Testimonial = { id: string; quote: string; author: string; role?: string; company?: string; avatar?: Media };
