import "dotenv/config";
import { z } from "zod";
// Fails fast at startup if a required secret is missing or weak.
export const env = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().min(1),
  FRONTEND_ORIGIN: z.string().url(),
  PUBLIC_API_ORIGIN: z.string().url().default("http://localhost:5000"),
  JWT_SECRET: z.string().min(32),
  UPLOAD_DIR: z.string().default("uploads"),
  NEXT_REVALIDATE_URL: z.string().url().optional(),
  NEXT_REVALIDATE_SECRET: z.string().min(16).optional(),
  COOKIE_DOMAIN: z.string().optional(),
}).parse(process.env);
