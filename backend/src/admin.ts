import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { contentAdminRouter } from "./content";
import { asyncH, esc, HttpError, list, listQuery, need, ok, parse } from "./http";
import { Activity, audit, Faq, Lead, Media, Navigation, Page, Post, Project, Service, Settings, Team, Testimonial, User } from "./models";
import { mediaRouter } from "./media";
import { revalidate } from "./revalidate";
import { oid, passwordPolicy, safeUrl, slug } from "./schemas";

export const adminRouter = Router();
adminRouter.use("/media", mediaRouter);
adminRouter.use(contentAdminRouter);

// ---- Site settings (saved and live immediately; no draft step) ----
export const settingsZ = z.object({
  siteName: z.string().min(1).max(80), logo: oid.nullable().optional(), favicon: oid.nullable().optional(), contactEmail: z.string().email().optional(),
  phoneNumbers: z.array(z.object({ label: z.string().max(40).optional(), value: z.string().max(40) }).strict()).max(10).default([]),
  offices: z.array(z.object({ label: z.string().max(60), city: z.string().max(60), country: z.string().max(60), address: z.string().max(200).optional(), phone: z.string().max(40).optional(), email: z.string().email().optional(), image: oid.optional() }).strict()).max(20).default([]),
  socialLinks: z.array(z.object({ platform: z.string().max(30), url: safeUrl }).strict()).max(15).default([]),
  headerCta: z.object({ label: z.string().max(40), href: safeUrl }).strict().optional(), footerDescription: z.string().max(400).optional(),
}).strict();
adminRouter.get("/settings", need("settings.read"), asyncH(async (_req, res) => ok(res, (await Settings.findOne({ key: "site" }))?.data ?? null)));
adminRouter.put("/settings", need("settings.manage"), asyncH(async (req, res) => {
  const data = parse(settingsZ, req.body);
  await Settings.findOneAndUpdate({ key: "site" }, { $set: { data, updatedBy: req.user!.id }, $inc: { version: 1 } }, { upsert: true });
  audit(req, "settings.update", "settings", "site");
  ok(res, { ...data, revalidated: await revalidate({ event: "content.published", entityType: "settings", tags: ["site-settings"], paths: ["/"] }) });
}));

// ---- Navigation builder (draft items -> publish) ----
type NavIn = { id: string; label: string; href: string; type: "internal" | "external" | "page"; pageSlug?: string; target: "_self" | "_blank"; visible: boolean; order: number; children: NavIn[] };
const navItem: z.ZodType<NavIn, z.ZodTypeDef, unknown> = z.lazy(() => z.object({
  id: z.string().min(1).max(64), label: z.string().min(1).max(80), href: safeUrl, type: z.enum(["internal", "external", "page"]), pageSlug: slug.optional(),
  target: z.enum(["_self", "_blank"]).default("_self"), visible: z.boolean().default(true), order: z.number().int().default(0), children: z.array(navItem).max(30).default([]),
}).strict());
function checkTree(items: NavIn[], depth = 1, seen = new Set<string>()) {
  if (depth > 3) throw new HttpError(400, "VALIDATION_ERROR", "Menus can be nested up to 3 levels.", [{ field: "items", message: "Too deeply nested." }]);
  for (const i of items) {
    if (seen.has(i.id)) throw new HttpError(400, "VALIDATION_ERROR", "Menu item ids must be unique.", [{ field: "items", message: `Duplicate id ${i.id}.` }]);
    seen.add(i.id); checkTree(i.children, depth + 1, seen);
  }
}
const placement = z.enum(["header", "footer", "utility"]);
adminRouter.get("/navigation/:placement", need("navigation.read"), asyncH(async (req, res) => {
  const pl = parse(placement, req.params.placement);
  const n = await Navigation.findOne({ placement: pl });
  ok(res, { placement: pl, draftItems: n?.draftItems ?? [], items: n?.items ?? [], version: n?.version ?? 0 });
}));
adminRouter.put("/navigation/:placement", need("navigation.manage"), asyncH(async (req, res) => {
  const pl = parse(placement, req.params.placement);
  const { items } = parse(z.object({ items: z.array(navItem).max(40) }).strict(), req.body);
  checkTree(items);
  await Navigation.findOneAndUpdate({ placement: pl }, { $set: { draftItems: items, updatedBy: req.user!.id } }, { upsert: true });
  audit(req, "navigation.update", "navigation", pl);
  ok(res, { placement: pl, draftItems: items });
}));
adminRouter.post("/navigation/:placement/publish", need("navigation.manage"), asyncH(async (req, res) => {
  const pl = parse(placement, req.params.placement);
  const n = await Navigation.findOne({ placement: pl });
  if (!n) throw new HttpError(404, "NOT_FOUND", "Save a draft first.");
  n.items = n.draftItems; n.version += 1; n.publishedAt = new Date(); n.markModified("items"); await n.save();
  audit(req, "navigation.publish", "navigation", pl);
  ok(res, { placement: pl, items: n.items, version: n.version, revalidated: await revalidate({ event: "content.published", entityType: "navigation", tags: [`navigation:${pl}`], paths: ["/"] }) });
}));

// ---- Leads inbox ----
const leadDTO = (l: any) => { const o = l.toObject(); const { _id, __v, ...rest } = o; return { id: String(_id), ...rest }; }; // eslint-disable-line @typescript-eslint/no-explicit-any
adminRouter.get("/leads", need("leads.read"), asyncH(async (req, res) => {
  const q = parse(listQuery.extend({ status: z.enum(["new", "contacted", "qualified", "closed", "spam"]).optional() }), req.query);
  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status;
  if (q.q) filter.$or = ["name", "email", "company"].map((f) => ({ [f]: { $regex: esc(q.q!), $options: "i" } }));
  const [rows, total] = await Promise.all([Lead.find(filter).sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit), Lead.countDocuments(filter)]);
  list(res, rows.map(leadDTO), { page: q.page, limit: q.limit, total });
}));
adminRouter.get("/leads/:id", need("leads.read"), asyncH(async (req, res) => { const l = await Lead.findById(req.params.id); if (!l) throw new HttpError(404, "NOT_FOUND", "Resource not found."); ok(res, leadDTO(l)); }));
adminRouter.patch("/leads/:id", need("leads.update"), asyncH(async (req, res) => {
  const l = await Lead.findById(req.params.id); if (!l) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  l.set(parse(z.object({ status: z.enum(["new", "contacted", "qualified", "closed", "spam"]).optional(), assignedTo: oid.nullable().optional() }).strict(), req.body)); await l.save();
  audit(req, "leads.update", "lead", l.id); ok(res, leadDTO(l));
}));
adminRouter.post("/leads/:id/notes", need("leads.update"), asyncH(async (req, res) => {
  const l = await Lead.findById(req.params.id); if (!l) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  l.notes.push({ text: parse(z.object({ text: z.string().min(1).max(2000) }).strict(), req.body).text, author: req.user!.id } as never); await l.save();
  audit(req, "leads.note", "lead", l.id); ok(res, leadDTO(l), 201);
}));

// ---- Users (super_admin only: users.manage) ----
const userDTO = (u: any) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, permissions: u.permissions, status: u.status, lastLoginAt: u.lastLoginAt }); // eslint-disable-line @typescript-eslint/no-explicit-any
adminRouter.get("/users", need("users.manage"), asyncH(async (req, res) => {
  const q = parse(z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().max(100).optional(),
  }), req.query);
  const filter = q.q ? { $or: ["name", "email"].map((field) => ({ [field]: { $regex: esc(q.q!), $options: "i" } })) } : {};
  const [rows, total] = await Promise.all([
    User.find(filter).select("name email role permissions status lastLoginAt").sort({ createdAt: 1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
    User.countDocuments(filter),
  ]);
  list(res, rows.map(userDTO), { page: q.page, limit: q.limit, total });
}));
adminRouter.post("/users", need("users.manage"), asyncH(async (req, res) => {
  const d = parse(z.object({ name: z.string().min(1).max(100), email: z.string().email().max(200), role: z.enum(["admin", "editor", "viewer"]), password: passwordPolicy }).strict(), req.body);
  const u = await User.create({ name: d.name, email: d.email, role: d.role, passwordHash: await bcrypt.hash(d.password, 12), passwordChangedAt: new Date() });
  audit(req, "users.create", "user", u.id); ok(res, userDTO(u), 201);
}));
adminRouter.patch("/users/:id", need("users.manage"), asyncH(async (req, res) => {
  const d = parse(z.object({ role: z.enum(["super_admin", "admin", "editor", "viewer"]).optional(), status: z.enum(["active", "disabled"]).optional(), permissions: z.array(z.string().regex(/^[a-z]+\.[a-z]+$/)).max(60).optional() }).strict(), req.body);
  if (req.params.id === req.user!.id && (d.role || d.status)) throw new HttpError(400, "VALIDATION_ERROR", "You cannot change your own role or status.");
  const u = await User.findById(req.params.id); if (!u) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  u.set(d); await u.save();
  audit(req, "users.update", "user", u.id); ok(res, userDTO(u));
}));

// ---- Dashboard + activity ----
adminRouter.get("/dashboard", need("dashboard.read"), asyncH(async (_req, res) => {
  const models = { pages: Page, services: Service, projects: Project, posts: Post, team: Team, faqs: Faq, testimonials: Testimonial };
  const counts = await Promise.all(Object.entries(models).map(async ([k, m]) => [k, { published: await m.countDocuments({ status: "published" }), draft: await m.countDocuments({ status: { $ne: "published" } }) }] as const));
  const [media, newLeads, recent] = await Promise.all([Media.countDocuments(), Lead.countDocuments({ status: "new" }), Activity.find().sort({ at: -1 }).limit(10).populate("actor", "name")]);
  ok(res, { content: Object.fromEntries(counts), media, newLeads, recentActivity: recent });
}));
adminRouter.get("/activity", need("activity.read"), asyncH(async (req, res) => {
  const q = parse(listQuery, req.query);
  const [rows, total] = await Promise.all([Activity.find().sort({ at: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).populate("actor", "name email"), Activity.countDocuments()]);
  list(res, rows, { page: q.page, limit: q.limit, total });
}));
