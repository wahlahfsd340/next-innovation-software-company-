import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { env } from "./env";

// Local disk: development only. Production needs an S3-compatible provider (not implemented yet).
if (env.NODE_ENV === "production") console.warn("WARNING: local disk storage is not for production use.");
export const uploadRoot = path.resolve(env.UPLOAD_DIR);
const KEY = /^[a-f0-9]{32}\.(jpg|png|webp|avif)$/;
export async function saveFile(key: string, data: Buffer) {
  if (!KEY.test(key)) throw new Error("unsafe storage key");
  await mkdir(uploadRoot, { recursive: true });
  await writeFile(path.join(uploadRoot, key), data, { flag: "wx" });
}
export async function removeFile(key: string) {
  if (!KEY.test(key)) return;
  await unlink(path.join(uploadRoot, key)).catch(() => undefined);
}
