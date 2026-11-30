import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import type { SessionUser } from "@/lib/admin-api";

const BASE = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";
// Server-side session check on every admin render (never cached).
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const res = await fetch(`${BASE}/auth/me`, { headers: { cookie: (await cookies()).toString() }, cache: "no-store" }).catch(() => null);
  if (!res) throw new Error("The API is unreachable.");
  if (res.status === 401) redirect("/admin/login");
  if (!res.ok) throw new Error("Could not verify your session.");
  const { data } = (await res.json()) as { data: { user: SessionUser } };
  return <AdminShell user={data.user}>{children}</AdminShell>;
}
