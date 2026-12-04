import Link from "next/link";
import { getLang } from "@/lib/api";
import { dict } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  const t = dict(await getLang());
  return <main className="mx-auto max-w-xl px-6 py-32"><h1 className="font-display text-4xl">{t.notFoundTitle}</h1><p className="mt-3 text-muted">404</p><Link href="/" className="mt-6 inline-block rounded-xl bg-primary px-5 py-3 text-white">{t.home}</Link></main>;
}
