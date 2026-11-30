import { createHmac } from "crypto";
import { env } from "./env";

export type RevalidatePayload = { event: string; entityType: string; slug?: string; tags: string[]; paths: string[] };
// Signs the exact body with HMAC-SHA256; the frontend verifies x-signature. Returns false on failure (logged, caller reports "refresh pending").
export async function revalidate(p: RevalidatePayload): Promise<boolean> {
  if (!env.NEXT_REVALIDATE_URL || !env.NEXT_REVALIDATE_SECRET) { console.warn("revalidation not configured"); return false; }
  const body = JSON.stringify(p);
  const signature = createHmac("sha256", env.NEXT_REVALIDATE_SECRET).update(body).digest("hex");
  try {
    const r = await fetch(env.NEXT_REVALIDATE_URL, { method: "POST", headers: { "content-type": "application/json", "x-signature": signature }, body, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`status ${r.status}`);
    return true;
  } catch (e) {
    console.error(JSON.stringify({ msg: "revalidation failed", event: p.event, entityType: p.entityType, slug: p.slug, error: (e as Error).message }));
    return false;
  }
}
