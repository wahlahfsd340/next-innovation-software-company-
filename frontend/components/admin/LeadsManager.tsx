"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminApiError, api, errMessage, type Pagination } from "@/lib/admin-api";
import { can } from "@/lib/rbac";
import { useUser } from "./AdminShell";
import { btn, cx, Field, inputCls, Modal, useToast } from "./ui";

const STATUSES = ["new", "contacted", "qualified", "closed", "spam"] as const;
type Status = (typeof STATUSES)[number];
type Lead = { id: string; name: string; email: string; company?: string; serviceInterest?: string; budget?: string; timeline?: string; message: string; sourcePage?: string; status: Status; createdAt: string; notes: { text: string; createdAt: string }[] };
const tone: Record<Status, string> = { new: "bg-primary/15 text-primary", contacted: "bg-amber-500/15 text-amber-500", qualified: "bg-emerald-500/15 text-emerald-500", closed: "bg-line/20 text-muted", spam: "bg-red-500/15 text-red-500" };

// Enquiries from the website contact form. Contents are plain text and rendered as text (never as HTML).
export function LeadsManager() {
  const user = useUser(), toast = useToast(), router = useRouter();
  const canEdit = can(user.role, user.permissions, "leads.update");
  const [items, setItems] = useState<Lead[]>([]), [pg, setPg] = useState<Pagination | null>(null), [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | Status>(""), [q, setQ] = useState(""), [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true), [error, setError] = useState(""), [open, setOpen] = useState<Lead | null>(null);
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status); if (query) params.set("q", query);
      const r = await api.get<Lead[]>(`/admin/leads?${params}`); setItems(r.data); setPg(r.pagination ?? null);
    } catch (e) { if (e instanceof AdminApiError && e.status === 401) router.replace("/admin/login"); setError(errMessage(e)); } finally { setLoading(false); }
  }, [page, status, query, router]);
  useEffect(() => { load(); }, [load]);

  function sync(l: Lead) { setOpen(l); setItems((xs) => xs.map((x) => (x.id === l.id ? l : x))); }
  async function setLeadStatus(l: Lead, s: Status) {
    setBusy(true);
    try { sync((await api.patch<Lead>(`/admin/leads/${l.id}`, { status: s })).data); toast("Status updated"); } catch (e) { toast(errMessage(e), "error"); } finally { setBusy(false); }
  }
  async function addNote() {
    if (!open || !note.trim()) return;
    setBusy(true);
    try { sync((await api.post<Lead>(`/admin/leads/${open.id}/notes`, { text: note.trim() })).data); setNote(""); toast("Note added"); } catch (e) { toast(errMessage(e), "error"); } finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Enquiries</h1>
      <form className="mt-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(q.trim()); }}>
        <input aria-label="Search enquiries" placeholder="Search name, email or company" className={cx(inputCls, "max-w-xs")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Filter by status" className={cx(inputCls, "max-w-[10rem]")} value={status} onChange={(e) => { setPage(1); setStatus(e.target.value as "" | Status); }}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className={btn.ghost}>Search</button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-500">{error} <button className="underline" onClick={load}>Retry</button></p>}
      {loading ? <p className="mt-6 text-muted">Loading...</p> : items.length === 0 ? <p className="mt-6 text-muted">No enquiries found.</p> : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line/25 bg-surface">
          <table className="w-full">
            <thead className="text-sm text-muted"><tr><th className="p-3 text-start">From</th><th className="p-3 text-start">Interest</th><th className="p-3 text-start">Status</th><th className="p-3 text-start">Received</th><th className="p-3"><span className="sr-only">Open</span></th></tr></thead>
            <tbody className="divide-y divide-line/20">
              {items.map((l) => (
                <tr key={l.id}>
                  <td className="p-3"><p className="font-medium">{l.name}</p><p className="text-sm text-muted">{l.email}</p></td>
                  <td className="p-3 text-sm">{l.serviceInterest || "-"}</td>
                  <td className="p-3"><span className={cx("rounded-full px-2 py-0.5 text-sm", tone[l.status])}>{l.status}</span></td>
                  <td className="p-3 text-sm text-muted">{new Date(l.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 text-end"><button className={btn.ghost} onClick={() => setOpen(l)}>Open</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pg && pg.totalPages > 1 && <div className="mt-4 flex items-center gap-3"><button className={btn.ghost} disabled={!pg.hasPreviousPage} onClick={() => setPage(page - 1)}>Previous</button><span className="text-sm text-muted">Page {pg.page} of {pg.totalPages}</span><button className={btn.ghost} disabled={!pg.hasNextPage} onClick={() => setPage(page + 1)}>Next</button></div>}
      {open && (
        <Modal title={`Enquiry from ${open.name}`} wide onClose={() => setOpen(null)}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {([["Email", open.email], ["Company", open.company], ["Service", open.serviceInterest], ["Budget", open.budget], ["Timeline", open.timeline], ["Page", open.sourcePage], ["Received", new Date(open.createdAt).toLocaleString()]] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-words">{k === "Email" ? <a className="text-accent" href={`mailto:${v}`}>{v}</a> : v}</dd></div>)}
          </dl>
          <p className="mt-5 whitespace-pre-wrap break-words rounded-lg border border-line/25 bg-bg p-4">{open.message}</p>
          <div className="mt-5"><Field label="Status"><select className={inputCls} disabled={!canEdit || busy} value={open.status} onChange={(e) => setLeadStatus(open, e.target.value as Status)}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></Field></div>
          <h3 className="mt-6 font-display font-semibold">Notes</h3>
          {open.notes.length === 0 ? <p className="mt-1 text-sm text-muted">No notes yet.</p> : <ul className="mt-2 space-y-2">{open.notes.map((n, i) => <li key={i} className="rounded-lg border border-line/25 p-3 text-sm"><p className="whitespace-pre-wrap break-words">{n.text}</p><time className="text-xs text-muted" dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString()}</time></li>)}</ul>}
          {canEdit && <div className="mt-3 flex gap-2"><textarea aria-label="New note" rows={2} maxLength={2000} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} /><button className={btn.primary} disabled={busy || !note.trim()} onClick={addNote}>Add</button></div>}
        </Modal>
      )}
    </div>
  );
}
