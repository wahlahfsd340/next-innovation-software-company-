"use client";
import { useState } from "react";
import { AdminApiError, api, errMessage, setCsrf } from "@/lib/admin-api";
import { useUser } from "./AdminShell";
import { btn, Field, inputCls, useToast } from "./ui";

export function AccountForm() {
  const user = useUser(), toast = useToast();
  const [busy, setBusy] = useState(false), [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, fd = new FormData(form);
    if (fd.get("newPassword") !== fd.get("confirm")) { setErrors({ confirm: "The passwords do not match." }); return; }
    setBusy(true); setErrors({});
    try {
      const r = await api.post<{ csrfToken: string }>("/auth/change-password", { currentPassword: String(fd.get("currentPassword")), newPassword: String(fd.get("newPassword")) });
      setCsrf(r.data.csrfToken); form.reset(); toast("Password changed. Other sessions were signed out.");
    } catch (err) { if (err instanceof AdminApiError) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message]))); toast(errMessage(err), "error"); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <h1 className="font-display text-3xl font-semibold">My account</h1>
      <p className="text-muted">{user.name} ({user.email}), role: {user.role.replace("_", " ")}</p>
      <h2 className="font-display text-xl font-semibold">Change password</h2>
      <Field label="Current password" error={errors.currentPassword}><input name="currentPassword" type="password" required autoComplete="current-password" className={inputCls} /></Field>
      <Field label="New password" error={errors.newPassword} help="At least 12 characters with upper case, lower case and a number."><input name="newPassword" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></Field>
      <Field label="Repeat new password" error={errors.confirm}><input name="confirm" type="password" required autoComplete="new-password" className={inputCls} /></Field>
      <button className={btn.primary} disabled={busy}>{busy ? "Saving..." : "Change password"}</button>
    </form>
  );
}
