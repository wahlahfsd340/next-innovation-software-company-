/* eslint-disable @typescript-eslint/no-explicit-any -- generic CRUD layer over several Mongoose models */
import { Router } from "express";
import type { Model } from "mongoose";
import type { ZodObject, ZodRawShape } from "zod";
import { asyncH, esc, HttpError, list, listQuery, need, ok, parse } from "./http";
import { audit, Faq, Media, mediaDTO, Page, Post, Project, Service, Team, Testimonial } from "./models";
import { revalidate } from "./revalidate";
import { faqZ, pageZ, postZ, projectZ, serviceZ, teamZ, testimonialZ } from "./schemas";

type Cfg = { name: string; model: Model<any>; schema: ZodObject<ZodRawShape>; titleField: string; media: string[]; blocks: string[]; publicFields: string[]; filters: Record<string, string>; slugged: boolean; invalidate: (slug?: string) => { tags: string[]; paths: string[] } };
const RESOURCES: Cfg[] = [
  { name: "pages", model: Page, schema: pageZ, titleField: "title", media: [], blocks: ["sections"], publicFields: ["title", "slug", "template", "sections", "seo"], filters: {}, slugged: true, invalidate: (s) => ({ tags: ["pages", `page:${s}`], paths: [s === "home" ? "/" : `/${s}`] }) },
  { name: "services", model: Service, schema: serviceZ, titleField: "title", media: ["image"], blocks: ["description"], publicFields: ["title", "slug", "category", "excerpt", "features", "technologies", "icon", "image", "order"], filters: { category: "category.slug" }, slugged: true, invalidate: (s) => ({ tags: ["services", `service:${s}`], paths: ["/", "/services", `/services/${s}`] }) },
  { name: "faqs", model: Faq, schema: faqZ, titleField: "question", media: [], blocks: [], publicFields: ["question", "answer", "category", "order"], filters: { category: "category" }, slugged: false, invalidate: () => ({ tags: ["faqs"], paths: ["/"] }) },
  { name: "team", model: Team, schema: teamZ, titleField: "name", media: ["portrait"], blocks: [], publicFields: ["name", "role", "bio", "portrait", "socialLinks", "department", "experience", "skills", "order"], filters: {}, slugged: false, invalidate: () => ({ tags: ["team"], paths: ["/", "/about"] }) },
  { name: "projects", model: Project, schema: projectZ, titleField: "title", media: ["coverImage", "gallery"], blocks: [], publicFields: ["title", "slug", "industry", "summary", "outcomes", "technologies", "coverImage", "featured"], filters: { featured: "featured" }, slugged: true, invalidate: (s) => ({ tags: ["projects", `project:${s}`], paths: ["/", "/projects", `/projects/${s}`] }) },
  { name: "posts", model: Post, schema: postZ, titleField: "title", media: ["coverImage"], blocks: ["body"], publicFields: ["title", "slug", "excerpt", "category", "tags", "author", "coverImage"], filters: { category: "category" }, slugged: true, invalidate: (s) => ({ tags: ["posts", `post:${s}`], paths: ["/", "/blog", `/blog/${s}`] }) },
  { name: "testimonials", model: Testimonial, schema: testimonialZ, titleField: "author", media: ["avatar"], blocks: [], publicFields: ["quote", "author", "role", "company", "avatar", "order"], filters: {}, slugged: false, invalidate: () => ({ tags: ["testimonials"], paths: ["/"] }) },
];
const SINGULAR: Record<string, string> = { pages: "page", services: "service", faqs: "faq", team: "team", projects: "project", posts: "post", testimonials: "testimonial" };

export async function attachMedia(rows: any[], fields: string[]) {
  const ids = new Set<string>();
  for (const r of rows) for (const f of fields) for (const v of [r[f]].flat()) if (typeof v === "string") ids.add(v);
  if (!ids.size) return rows;
  const media = await Media.find({ _id: { $in: [...ids] } }).select("_id storageKey mimeType size width height alt title caption folder createdAt").lean();
  const map = new Map(media.map((m) => [String(m._id), mediaDTO(m)]));
  for (const r of rows) for (const f of fields) r[f] = Array.isArray(r[f]) ? r[f].map((x: string) => map.get(x)).filter(Boolean) : map.get(r[f]);
  return rows;
}
// Image blocks only store a media id. Resolve them to full media objects so the public site can render them.
const imageIds = (rows: any[], fields: string[]) => rows.flatMap((r) => fields.flatMap((f) => (Array.isArray(r[f]) ? r[f] : []))).filter((b: any) => b?.type === "image" && typeof b.data?.mediaId === "string").map((b: any) => b.data.mediaId as string);
export async function attachBlockMedia(rows: any[], fields: string[]) {
  const ids = [...new Set(imageIds(rows, fields))];
  if (!ids.length) return rows;
  const media = await Media.find({ _id: { $in: ids } }).select("_id storageKey mimeType size width height alt title caption folder createdAt").lean();
  const map = new Map(media.map((m) => [String(m._id), mediaDTO(m)]));
  for (const r of rows) for (const f of fields) if (Array.isArray(r[f])) r[f] = r[f].map((b: any) => (b?.type === "image" ? { ...b, data: { ...b.data, media: map.get(b.data.mediaId) } } : b));
  return rows;
}
const adminDTO = (d: any) => { const { _id, __v, live, createdBy, updatedBy, ...rest } = d.toObject(); return { id: String(_id), ...rest, hasLive: !!live }; };
const publicDTO = (r: any) => ({ id: String(r._id), ...r.live, publishedAt: r.publishedAt, updatedAt: r.updatedAt, version: r.version });

export const contentAdminRouter = Router();
export const contentPublicRouter = Router();

for (const cfg of RESOURCES) {
  const r = Router(), p = cfg.name;
  const find = async (id: string) => { const d = await cfg.model.findById(id); if (!d) throw new HttpError(404, "NOT_FOUND", "Resource not found."); return d; };
  const fire = async (event: string, d: any, slug?: string) => revalidate({ event, entityType: SINGULAR[p], slug, ...cfg.invalidate(slug) });

  r.get("/", need(`${p}.read`), asyncH(async (req, res) => {
    const q = parse(listQuery, req.query);
    const filter: Record<string, unknown> = {};
    if (q.status) filter.status = q.status;
    if (q.q) filter[cfg.titleField] = { $regex: esc(q.q), $options: "i" };
    const [rows, total] = await Promise.all([cfg.model.find(filter).sort({ [q.sort]: q.order === "asc" ? 1 : -1, createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit), cfg.model.countDocuments(filter)]);
    list(res, rows.map(adminDTO), { page: q.page, limit: q.limit, total });
  }));
  r.post("/", need(`${p}.create`), asyncH(async (req, res) => {
    const doc = await cfg.model.create({ ...parse(cfg.schema, req.body), createdBy: req.user!.id, updatedBy: req.user!.id });
    audit(req, `${p}.create`, SINGULAR[p], doc.id);
    ok(res, adminDTO(doc), 201);
  }));
  r.get("/:id", need(`${p}.read`), asyncH(async (req, res) => ok(res, adminDTO(await find(req.params.id)))));
  r.patch("/:id", need(`${p}.update`), asyncH(async (req, res) => {
    const doc = await find(req.params.id);
    doc.set({ ...parse(cfg.schema.partial(), req.body), updatedBy: req.user!.id }); // draft only: public data is untouched until publish
    await doc.save();
    audit(req, `${p}.update`, SINGULAR[p], doc.id);
    ok(res, adminDTO(doc));
  }));
  r.delete("/:id", need(`${p}.delete`), asyncH(async (req, res) => {
    const doc = await find(req.params.id);
    const slug = (doc as any).slug, wasLive = doc.status === "published";
    await doc.deleteOne();
    audit(req, `${p}.delete`, SINGULAR[p], doc.id);
    if (wasLive) await fire("content.unpublished", doc, slug);
    res.status(204).end();
  }));
  r.post("/:id/publish", need(`${p}.publish`), asyncH(async (req, res) => {
    const doc = await find(req.params.id);
    const obj = doc.toObject();
    const snapshot = parse(cfg.schema, Object.fromEntries(Object.keys(cfg.schema.shape).map((k) => [k, obj[k]]))); // full validation before going live
    const mediaIds = [...cfg.media.flatMap((f) => [snapshot[f]].flat()).filter((v): v is string => typeof v === "string"), ...imageIds([snapshot], cfg.blocks)];
    if (mediaIds.length && (await Media.countDocuments({ _id: { $in: mediaIds } })) !== new Set(mediaIds).size) throw new HttpError(400, "VALIDATION_ERROR", "Please correct the highlighted fields.", [{ field: cfg.media[0], message: "An image no longer exists." }]);
    doc.set({ live: snapshot, status: "published", publishedAt: new Date(), version: (doc.version ?? 0) + 1, updatedBy: req.user!.id });
    doc.markModified("live");
    await doc.save();
    audit(req, `${p}.publish`, SINGULAR[p], doc.id);
    const revalidated = await fire("content.published", doc, (snapshot as any).slug);
    ok(res, { ...adminDTO(doc), revalidated });
  }));
  r.post("/:id/unpublish", need(`${p}.publish`), asyncH(async (req, res) => {
    const doc = await find(req.params.id);
    doc.set({ status: "draft", updatedBy: req.user!.id }); await doc.save();
    audit(req, `${p}.unpublish`, SINGULAR[p], doc.id);
    ok(res, { ...adminDTO(doc), revalidated: await fire("content.unpublished", doc, (doc as any).slug) });
  }));
  contentAdminRouter.use(`/${p}`, r);

  // Public: published snapshot only. Unknown or unpublished slugs get the same 404.
  contentPublicRouter.get(`/${p}`, asyncH(async (req, res) => {
    const q = parse(listQuery, req.query);
    const filter: Record<string, unknown> = { status: "published" };
    if (q.q) filter[`live.${cfg.titleField}`] = { $regex: esc(q.q), $options: "i" };
    for (const [param, path] of Object.entries(cfg.filters)) { const v = (q as Record<string, unknown>)[param]; if (v !== undefined) filter[`live.${path}`] = v === "true" ? true : v === "false" ? false : v; }
    const sortKey = q.sort === "order" ? "live.order" : q.sort;
    const projection = [...cfg.publicFields.map((field) => `live.${field}`), "status", "publishedAt", "updatedAt", "createdAt"].join(" ");
    const [rows, total] = await Promise.all([cfg.model.find(filter).select(projection).sort({ [sortKey]: q.order === "asc" ? 1 : -1, createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(), cfg.model.countDocuments(filter)]);
    list(res, await attachMedia(rows.map(publicDTO), cfg.media), { page: q.page, limit: q.limit, total });
  }));
  if (cfg.slugged) contentPublicRouter.get(`/${p}/:slug`, asyncH(async (req, res) => {
    const row = await cfg.model.findOne({ status: "published", "live.slug": String(req.params.slug) }).lean();
    if (!row) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
    ok(res, (await attachBlockMedia(await attachMedia([publicDTO(row)], cfg.media), cfg.blocks))[0]);
  }));
}
