// Usage: ADMIN_EMAIL=you@example.com ADMIN_NAME="Your Name" ADMIN_PASSWORD='...' npm run create-admin
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { z } from "zod";
import { env } from "../src/env";
import { User } from "../src/models";
import { passwordPolicy } from "../src/schemas";

async function run() {
  const input = z.object({ ADMIN_EMAIL: z.string().email(), ADMIN_NAME: z.string().min(1), ADMIN_PASSWORD: passwordPolicy }).parse(process.env);
  await mongoose.connect(env.MONGODB_URI);
  if (await User.exists({ role: "super_admin" })) throw new Error("A super admin already exists. Create more users from the admin panel.");
  await User.create({ name: input.ADMIN_NAME, email: input.ADMIN_EMAIL, role: "super_admin", passwordHash: await bcrypt.hash(input.ADMIN_PASSWORD, 12), passwordChangedAt: new Date() });
  console.log("Super admin created.");
}
run().catch((e) => { console.error((e as Error).message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
