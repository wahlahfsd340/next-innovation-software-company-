import mongoose, { Schema } from "mongoose";
import { env } from "./env";

const M = Schema.Types.Mixed, OID = Schema.Types.ObjectId;
// Every content doc keeps editable draft fields at the top level and the published snapshot in `live`.
// Public routes read only `live` of status=published docs, so saving a draft never changes the site.
const stamp = { status: { type: String, enum: ["draft", "published", "archived"], default: "draft" }, publishedAt: Date, version: { type: Number, default: 1 }, live: M, createdBy: { type: OID, ref: "User" }, updatedBy: { type: OID, ref: "User" } };
function content(name: string, keys: string[]) {
  const f: Record<string, unknown> = {};
  for (const k of keys) f[k] = k === "slug" ? { type: String, unique: true, sparse: true } : k === "order" ? { type: Number, default: 0 } : M;
  const schema = new Schema({ ...f, ...stamp }, { timestamps: true, minimize: false });
  schema.index({ status: 1, updatedAt: -1 });
  schema.index({ status: 1, publishedAt: -1 });
  if (keys.includes("slug")) schema.index({ status: 1, "live.slug": 1 });
  if (keys.includes("order")) schema.index({ status: 1, "live.order": 1 });
  return mongoose.model(name, schema);
}
export const Page = content("Page", ["title", "slug", "template", "sections", "seo"]);
export const Service = content("Service", ["title", "slug", "category", "excerpt", "description", "features", "technologies", "icon", "image", "ctaLabel", "ctaHref", "seo", "order"]);
export const Faq = content("Faq", ["question", "answer", "category", "order"]);
export const Team = content("TeamMember", ["name", "role", "bio", "portrait", "socialLinks", "department", "experience", "skills", "order"]);
export const Project = content("Project", ["title", "slug", "industry", "summary", "challenge", "solution", "outcomes", "technologies", "coverImage", "gallery", "featured", "seo"]);
export const Post = content("Post", ["title", "slug", "excerpt", "body", "category", "tags", "author", "coverImage", "seo"]);
export const Testimonial = content("Testimonial", ["quote", "author", "role", "company", "avatar", "order"]);

const userSchema = new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, role: { type: String, enum: ["super_admin", "admin", "editor", "viewer"], default: "editor" },
  permissions: { type: [String], default: [] }, status: { type: String, enum: ["active", "disabled"], default: "active" }, lastLoginAt: Date, passwordChangedAt: Date,
}, { timestamps: true });
userSchema.index({ createdAt: 1 });
export const User = mongoose.model("User", userSchema);

const mediaSchema = new Schema({
  storageKey: { type: String, required: true }, mimeType: String, size: Number, width: Number, height: Number, checksum: String,
  alt: { type: String, default: "" }, title: String, caption: String, folder: String, uploadedBy: { type: OID, ref: "User" },
}, { timestamps: true });
mediaSchema.index({ folder: 1, createdAt: -1 });
export const Media = mongoose.model("MediaAsset", mediaSchema);
export const mediaDTO = (m: { _id: unknown; storageKey: string; mimeType?: string | null; size?: number | null; width?: number | null; height?: number | null; alt?: string | null; title?: string | null; caption?: string | null; folder?: string | null; createdAt?: Date }) => ({
  id: String(m._id), url: `${env.PUBLIC_API_ORIGIN}/uploads/${m.storageKey}`, mimeType: m.mimeType, size: m.size, width: m.width ?? undefined, height: m.height ?? undefined,
  alt: m.alt ?? "", title: m.title ?? undefined, caption: m.caption ?? undefined, folder: m.folder ?? undefined, createdAt: m.createdAt?.toISOString(),
});

const leadSchema = new Schema({
  name: String, email: { type: String, index: true }, company: String, serviceInterest: String, budget: String, timeline: String, message: String, sourcePage: String,
  status: { type: String, enum: ["new", "contacted", "qualified", "closed", "spam"], default: "new" }, assignedTo: { type: OID, ref: "User" },
  notes: [{ text: String, author: { type: OID, ref: "User" }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });
leadSchema.index({ status: 1, createdAt: -1 });
export const Lead = mongoose.model("Lead", leadSchema);
const activitySchema = new Schema({ actor: { type: OID, ref: "User" }, action: String, entityType: String, entityId: String, ip: String }, { timestamps: { createdAt: "at", updatedAt: false } });
activitySchema.index({ at: -1 });
export const Activity = mongoose.model("ActivityLog", activitySchema);
export const Navigation = mongoose.model("NavigationMenu", new Schema({ placement: { type: String, enum: ["header", "footer", "utility"], unique: true }, draftItems: { type: M, default: [] }, items: { type: M, default: [] }, version: { type: Number, default: 0 }, publishedAt: Date, updatedBy: { type: OID, ref: "User" } }, { timestamps: true, minimize: false }));
export const Settings = mongoose.model("SiteSettings", new Schema({ key: { type: String, unique: true }, data: M, version: { type: Number, default: 1 }, updatedBy: { type: OID, ref: "User" } }, { timestamps: true, minimize: false }));

export function audit(req: { user?: { id: string }; ip?: string }, action: string, entityType: string, entityId?: string) {
  Activity.create({ actor: req.user?.id, action, entityType, entityId, ip: req.ip }).catch((e) => console.error("audit failed", (e as Error).message));
}
