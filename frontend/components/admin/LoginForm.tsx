"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminApiError, api, setCsrf } from "@/lib/admin-api";
import { btn, Field, inputCls } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return; // block duplicate submits
    const fd = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const r = await api.post<{ csrfToken: string }>("/auth/login", { email: String(fd.get("email")), password: String(fd.get("password")) });
      setCsrf(r.data.csrfToken);
      router.replace("/admin/dashboard"); router.refresh();
    } catch (err) {
      setError(err instanceof AdminApiError && err.code === "RATE_LIMITED" ? "Too many attempts. Wait a few minutes and try again." : err instanceof AdminApiError && err.code === "INVALID_CREDENTIALS" ? "Email or password is incorrect." : err instanceof AdminApiError ? err.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-card border border-line/25 bg-surface p-8">
      <h1 className="font-display text-2xl font-semibold">Sign in</h1>
      <Field label="Email"><input name="email" type="email" required autoComplete="username" className={inputCls} /></Field>
      <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></Field>
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      <button disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}
