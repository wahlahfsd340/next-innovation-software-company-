import mongoose from "mongoose";
import { app } from "./app";
import { env } from "./env";

async function main() {
  await mongoose.connect(env.MONGODB_URI);
  const server = app.listen(env.PORT, () => console.log(`API listening on :${env.PORT}`));
  const stop = (signal: string) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => stop("SIGTERM")); process.on("SIGINT", () => stop("SIGINT"));
}
process.on("unhandledRejection", (e) => console.error("unhandledRejection", e));
main().catch((e) => { console.error("startup failed", (e as Error).message); process.exit(1); });
