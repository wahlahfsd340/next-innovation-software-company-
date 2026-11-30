import { Router } from "express";
import { z } from "zod";
import { attachMedia, contentPublicRouter } from "./content";
import { asyncH, limiter, ok, parse } from "./http";
import { Lead, Navigation, Settings } from "./models";


export const publicRouter = Router();
publicRouter.use((req, res, next) => { if (req.method === "GET") res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60"); next(); });

publicRouter.get("/settings", asyncH(async (_req, res) => {
  const d = ((await Settings.findOne({ key: "site" }))?.data ?? { siteName: "Next Innovations", phoneNumbers: [], offices: [], socialLinks: [] }) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const [one] = await attachMedia([{ logo: d.logo ?? undefined, favicon: d.favicon ?? undefined }], ["logo", "favicon"]);
  const offices = await attachMedia((d.offices ?? []).map((o: object) => ({ ...o })), ["image"]);
  ok(res, { ...d, logo: one.logo, favicon: one.favicon, offices });
}));
type Item = { visible: boolean; children: Item[] };
const onlyVisible = (items: Item[]): Item[] => items.filter((i) => i.visible).map((i) => ({ ...i, children: onlyVisible(i.children) }));
publicRouter.get("/navigation", asyncH(async (req, res) => {
  const pl = parse(z.enum(["header", "footer", "utility"]).default("header"), req.query.placement);
  const n = await Navigation.findOne({ placement: pl });
  ok(res, { placement: pl, items: onlyVisible((n?.items as Item[]) ?? []), updatedAt: n?.publishedAt?.toISOString() ?? null, version: n?.version ?? 0 });
}));
publicRouter.use(contentPublicRouter);

// Public lead form: strict schema means visitors can never set status, assignedTo or notes.
publicRouter.post("/leads", limiter(60 * 60 * 1000, 5), asyncH(async (req, res) => {
  const d = parse(z.object({
    name: z.string().min(1).max(100), email: z.string().email().max(200), company: z.string().max(120).optional(), serviceInterest: z.string().max(120).optional(),
    budget: z.string().max(60).optional(), timeline: z.string().max(60).optional(), message: z.string().min(10).max(4000), sourcePage: z.string().max(200).optional(), website: z.string().max(200).optional(),
  }).strict(), req.body);
  const { website, ...lead } = d;
  if (!website) await Lead.create(lead); // filled honeypot = bot: pretend success, store nothing
  res.set("Cache-Control", "no-store");
  ok(res, { received: true }, 201);
}));
