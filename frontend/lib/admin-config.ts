export type FieldType = "text" | "textarea" | "number" | "slug" | "media" | "mediaMulti" | "lines" | "links" | "bool" | "blocks" | "category" | "seo";
export type FieldDef = { key: string; label: string; type: FieldType; required?: boolean; help?: string };
export type ResourceCfg = { label: string; titleKey: string; fields: FieldDef[] };
const seo: FieldDef = { key: "seo", label: "Search appearance (SEO)", type: "seo" };
const order: FieldDef = { key: "order", label: "Display order", type: "number", help: "Lower numbers show first." };

export const RESOURCES: Record<string, ResourceCfg> = {
  pages: { label: "Pages", titleKey: "title", fields: [
    { key: "title", label: "Title", type: "text", required: true }, { key: "slug", label: "Web address (slug)", type: "slug", required: true, help: "Use \"home\" for the home page." },
    { key: "sections", label: "Page content", type: "blocks" }, seo] },
  services: { label: "Services", titleKey: "title", fields: [
    { key: "title", label: "Title", type: "text", required: true }, { key: "slug", label: "Web address (slug)", type: "slug", required: true },
    { key: "category", label: "Category", type: "category", required: true }, { key: "excerpt", label: "Short description", type: "textarea" },
    { key: "image", label: "Image", type: "media" }, { key: "description", label: "Full description", type: "blocks" },
    { key: "features", label: "Features (one per line)", type: "lines" }, { key: "technologies", label: "Technologies (one per line)", type: "lines" },
    { key: "ctaLabel", label: "Button label", type: "text" }, { key: "ctaHref", label: "Button link", type: "text", help: "/contact or https://..." }, order, seo] },
  projects: { label: "Projects", titleKey: "title", fields: [
    { key: "title", label: "Title", type: "text", required: true }, { key: "slug", label: "Web address (slug)", type: "slug", required: true },
    { key: "industry", label: "Industry", type: "text" }, { key: "summary", label: "Summary", type: "textarea" }, { key: "challenge", label: "Challenge", type: "textarea" },
    { key: "solution", label: "Solution", type: "textarea" }, { key: "outcomes", label: "Outcomes (one per line)", type: "lines", help: "Only add results you can verify." },
    { key: "technologies", label: "Technologies (one per line)", type: "lines" }, { key: "coverImage", label: "Cover image", type: "media" },
    { key: "gallery", label: "Gallery", type: "mediaMulti" }, { key: "featured", label: "Featured on the home page", type: "bool" }, seo] },
  posts: { label: "Blog posts", titleKey: "title", fields: [
    { key: "title", label: "Title", type: "text", required: true }, { key: "slug", label: "Web address (slug)", type: "slug", required: true },
    { key: "excerpt", label: "Short summary", type: "textarea" }, { key: "coverImage", label: "Cover image", type: "media" }, { key: "body", label: "Article", type: "blocks" },
    { key: "category", label: "Category", type: "text" }, { key: "tags", label: "Tags (one per line)", type: "lines" }, { key: "author", label: "Author name", type: "text" }, seo] },
  testimonials: { label: "Testimonials", titleKey: "author", fields: [
    { key: "quote", label: "Quote", type: "textarea", required: true, help: "Only publish testimonials you have permission to use." },
    { key: "author", label: "Name", type: "text", required: true }, { key: "role", label: "Role", type: "text" }, { key: "company", label: "Company", type: "text" },
    { key: "avatar", label: "Photo", type: "media" }, order] },
  team: { label: "Team", titleKey: "name", fields: [
    { key: "name", label: "Name", type: "text", required: true }, { key: "role", label: "Role", type: "text", required: true }, { key: "portrait", label: "Portrait", type: "media" },
    { key: "bio", label: "Bio", type: "textarea" }, { key: "department", label: "Department", type: "text" },
    { key: "experience", label: "Experience (years)", type: "text", help: "For example: 5.7+." }, { key: "skills", label: "Expertise (one per line)", type: "lines" },
    { key: "socialLinks", label: "Social links (platform | link, one per line)", type: "links" }, order] },
  faqs: { label: "FAQs", titleKey: "question", fields: [
    { key: "question", label: "Question", type: "text", required: true }, { key: "answer", label: "Answer", type: "textarea", required: true },
    { key: "category", label: "Group", type: "text" }, order] },
};
