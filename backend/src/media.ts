import { createHash, randomBytes } from "crypto";
import { Router } from "express";
import multer from "multer";
import sharp from "sharp";
import { z } from "zod";
import { asyncH, esc, HttpError, limiter, list, need, ok, parse } from "./http";
import { audit, Faq, Media, mediaDTO, Page, Project, Service, Settings, Team } from "./models";
import { removeFile, saveFile } from "./storage";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const metaZ = z.object({ alt: z.string().max(200).default(""), title: z.string().max(120).optional(), caption: z.string().max(300).optional(), folder: z.string().max(60).optional() }).strict();
const FORMATS = ["jpeg", "png", "webp", "avif"] as const;

// Never trust the MIME type or extension: sharp decodes the real bytes. SVG and anything else is rejected.
async function processImage(buf: Buffer) {
  try {
    const img = sharp(buf, { limitInputPixels: 40_000_000 });
    const m = await img.metadata();
    const fmt = m.format === "heif" && m.compression === "av1" ? "avif" : m.format;
    if (!fmt || !(FORMATS as readonly string[]).includes(fmt)) throw new HttpError(400, "INVALID_IMAGE", "Upload a JPEG, PNG, WebP or AVIF image.");
    // rotate() applies EXIF orientation; re-encoding drops other metadata (GPS etc.).
    const { data, info } = await img.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).toFormat(fmt as (typeof FORMATS)[number]).toBuffer({ resolveWithObject: true });
    return { data, info, fmt, ext: fmt === "jpeg" ? "jpg" : fmt };
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "INVALID_IMAGE", "Upload a valid JPEG, PNG, WebP or AVIF image.");
  }
}
async function store(buf: Buffer) {
  const p = await processImage(buf);
  const key = `${randomBytes(16).toString("hex")}.${p.ext}`;
  await saveFile(key, p.data);
  return { storageKey: key, mimeType: `image/${p.fmt}`, size: p.data.length, width: p.info.width, height: p.info.height, checksum: createHash("sha256").update(p.data).digest("hex") };
}
// An asset still used by a draft or published item cannot be deleted: unlink it first.
async function isReferenced(id: string) {
  const checks: Promise<unknown>[] = [];
  const fields: [typeof Service, string[]][] = [[Service, ["image"]], [Team, ["portrait"]], [Project, ["coverImage", "gallery"]], [Page, []], [Faq, []]] as never;
  for (const [model, fs] of fields) for (const f of fs) checks.push(model.exists({ $or: [{ [f]: id }, { [`live.${f}`]: id }] }));
  checks.push(Page.exists({ $or: [{ "sections.data.mediaId": id }, { "live.sections.data.mediaId": id }, { "seo.ogImage": id }] }));
  checks.push(Settings.exists({ $or: [{ "data.logo": id }, { "data.favicon": id }, { "data.offices.image": id }] }));
  return (await Promise.all(checks)).some(Boolean);
}

export const mediaRouter = Router();
mediaRouter.post("/", need("media.upload"), limiter(10 * 60 * 1000, 60), upload.single("file"), asyncH(async (req, res) => {
  if (!req.file) throw new HttpError(400, "VALIDATION_ERROR", "Please correct the highlighted fields.", [{ field: "file", message: "Choose an image to upload." }]);
  const meta = parse(metaZ, req.body ?? {});
  const doc = await Media.create({ ...(await store(req.file.buffer)), ...meta, uploadedBy: req.user!.id });
  audit(req, "media.upload", "media", doc.id);
  ok(res, mediaDTO(doc), 201);
}));
mediaRouter.get("/", need("media.read"), asyncH(async (req, res) => {
  const q = parse(z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), q: z.string().max(100).optional(), folder: z.string().max(60).optional() }), req.query);
  const filter: Record<string, unknown> = {};
  if (q.folder) filter.folder = q.folder;
  if (q.q) filter.$or = [{ title: { $regex: esc(q.q), $options: "i" } }, { alt: { $regex: esc(q.q), $options: "i" } }];
  const [rows, total] = await Promise.all([
    Media.find(filter).select("storageKey mimeType size width height alt title caption folder createdAt").sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
    Media.countDocuments(filter),
  ]);
  list(res, rows.map(mediaDTO), { page: q.page, limit: q.limit, total });
}));
mediaRouter.get("/:id", need("media.read"), asyncH(async (req, res) => {
  const m = await Media.findById(req.params.id); if (!m) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  ok(res, mediaDTO(m));
}));
mediaRouter.patch("/:id", need("media.update"), asyncH(async (req, res) => {
  const m = await Media.findById(req.params.id); if (!m) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  m.set(parse(metaZ.partial(), req.body)); await m.save();
  audit(req, "media.update", "media", m.id);
  ok(res, mediaDTO(m));
}));
// Replace keeps the same media id (so every reference stays valid) but issues a new URL.
mediaRouter.post("/:id/replace", need("media.upload"), limiter(10 * 60 * 1000, 60), upload.single("file"), asyncH(async (req, res) => {
  const m = await Media.findById(req.params.id); if (!m) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  if (!req.file) throw new HttpError(400, "VALIDATION_ERROR", "Please correct the highlighted fields.", [{ field: "file", message: "Choose an image to upload." }]);
  const old = m.storageKey;
  m.set(await store(req.file.buffer)); await m.save();
  await removeFile(old);
  audit(req, "media.replace", "media", m.id);
  ok(res, mediaDTO(m));
}));
mediaRouter.delete("/:id", need("media.delete"), asyncH(async (req, res) => {
  const m = await Media.findById(req.params.id); if (!m) throw new HttpError(404, "NOT_FOUND", "Resource not found.");
  if (await isReferenced(m.id)) throw new HttpError(409, "MEDIA_IN_USE", "This image is used by content. Remove it from there first.");
  await m.deleteOne(); await removeFile(m.storageKey);
  audit(req, "media.delete", "media", m.id);
  res.status(204).end();
}));
