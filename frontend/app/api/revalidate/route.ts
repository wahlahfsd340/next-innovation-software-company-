import { createHmac, timingSafeEqual } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

// Server-to-server only. Backend signs the raw body: x-signature = HMAC-SHA256(body, REVALIDATE_SECRET).
const TAG = /^[a-z0-9:_-]{1,64}$/;
const PATH = /^\/[a-z0-9/_-]{0,120}$/i;
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const raw = await req.text();
  if (!secret) return NextResponse.json({ ok: false }, { status: 503 });
  const expected = createHmac("sha256", secret).update(raw).digest();
  const given = Buffer.from(req.headers.get("x-signature") ?? "", "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ ok: false }, { status: 401 });
  let body: { tags?: unknown; paths?: unknown };
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const tags = Array.isArray(body.tags) ? body.tags.filter((x): x is string => typeof x === "string" && TAG.test(x)).slice(0, 20) : [];
  const paths = Array.isArray(body.paths) ? body.paths.filter((x): x is string => typeof x === "string" && PATH.test(x)).slice(0, 20) : [];
  tags.forEach((t) => revalidateTag(t));
  paths.forEach((p) => revalidatePath(p));
  return NextResponse.json({ ok: true, tags, paths });
}
