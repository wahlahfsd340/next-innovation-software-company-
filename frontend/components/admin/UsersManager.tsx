"use client";
import { useCallback, useEffect, useState } from "react";
import { api, AdminApiError, errMessage, type Pagination } from "@/lib/admin-api";
import { btn, Field, inputCls, Modal, useToast } from "./ui";
import { useUser } from "./AdminShell";

type U = { id: string; name: string; email: string; role: "super_admin" | "admin" | "editor" | "viewer"; status: "active" | "disabled"; lastLoginAt?: string };
const ROLE_HELP: Record<string, string> = { admin: "Everything except managing users", editor: "Create and edit content, upload media, cannot publish or see enquiries", viewer: "Read-only access" };

// Only super admins reach this screen (users.manage). The backend enforces it on every call.
export function UsersManager() {
  const me = useUser(), toast = useToast();
  const [users, setUsers] = useState<U[]>([]), [pg, setPg] = useState<Pagination | null>(null), [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [create, setCreate] = useState(false), [busy, setBusy] = useState(false), [errors, setErrors] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await api.get<U[]>(`/admin/users?page=${page}&limit=20`); setUsers(result.data); setPg(result.pagination ?? null); }
    catch (e) { setError(errMessage(e)); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);

  async function patch(u: U, body: Partial<Pick<U, "role" | "status">>) {
    setBusy(true);
    try { await api.patch(`/admin/users/${u.id}`, body); toast("User updated"); await load(); } catch (e) { toast(errMessage(e), "error"); } finally { setBusy(false); }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const fd = new FormData(e.currentTarget); setBusy(true); setErrors({});
    try {
      await api.post("/admin/users", { name: String(fd.get("name")).trim(), email: String(fd.get("email")).trim(), role: String(fd.get("role")), password: String(fd.get("password")) });
      toast("User created"); setCreate(false); await load();
    } catch (err) { if (err instanceof AdminApiError) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message]))); toast(errMessage(err), "error"); } finally { setBusy(false); }
  }
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-semibold">Users</h1><button className={btn.primary} onClick={() => { setErrors({}); setCreate(true); }}>New user</button></div>
      {error && <p role="alert" className="mt-4 text-red-500">{error}</p>}
      {loading ? <p className="mt-6 text-muted">Loading...</p> : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line/25 bg-surface">
          <table className="w-full">
            <thead className="text-sm text-muted"><tr><th className="p-3 text-start">Name</th><th className="p-3 text-start">Role</th><th className="p-3 text-start">Status</th><th className="p-3 text-start">Last sign-in</th></tr></thead>
            <tbody className="divide-y divide-line/20">
              {users.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td className="p-3"><p className="font-medium">{u.name}{self && " (you)"}</p><p className="text-sm text-muted">{u.email}</p></td>
                    <td className="p-3"><select aria-label={`Role for ${u.name}`} className={inputCls} disabled={self || busy} value={u.role} onChange={(e) => patch(u, { role: e.target.value as U["role"] })}>{["super_admin", "admin", "editor", "viewer"].map((r) => <option key={r} value={r}>{r.replace("_", " ")}</option>)}</select></td>
                    <td className="p-3"><button className={btn.ghost} disabled={self || busy} onClick={() => patch(u, { status: u.status === "active" ? "disabled" : "active" })}>{u.status === "active" ? "Active (disable)" : "Disabled (enable)"}</button></td>
                    <td className="p-3 text-sm text-muted">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pg && pg.totalPages > 1 && <div className="mt-4 flex items-center gap-3"><button className={btn.ghost} disabled={!pg.hasPreviousPage} onClick={() => setPage((current) => current - 1)}>Previous</button><span className="text-sm text-muted">Page {pg.page} of {pg.totalPages}</span><button className={btn.ghost} disabled={!pg.hasNextPage} onClick={() => setPage((current) => current + 1)}>Next</button></div>}
      {create && (
        <Modal title="New user" onClose={() => setCreate(false)}>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Name *" error={errors.name}><input name="name" required className={inputCls} /></Field>
            <Field label="Email *" error={errors.email}><input name="email" type="email" required className={inputCls} /></Field>
            <Field label="Role *" help={Object.values(ROLE_HELP).join(". ")}><select name="role" defaultValue="editor" className={inputCls}>{["admin", "editor", "viewer"].map((r) => <option key={r} value={r}>{r}</option>)}</select></Field>
            <Field label="Temporary password *" error={errors.password} help="At least 12 characters with upper case, lower case and a number. Ask the person to change it after signing in."><input name="password" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></Field>
            <div className="flex justify-end gap-2"><button type="button" className={btn.ghost} onClick={() => setCreate(false)}>Cancel</button><button className={btn.primary} disabled={busy}>{busy ? "Creating..." : "Create user"}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
