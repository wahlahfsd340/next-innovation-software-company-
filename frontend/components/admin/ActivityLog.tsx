"use client";
import { useCallback, useEffect, useState } from "react";
import { api, errMessage, type Pagination } from "@/lib/admin-api";
import { btn } from "./ui";

type Row = { _id: string; action: string; entityType?: string; entityId?: string; ip?: string; at: string; actor?: { name: string; email?: string } };

// Read-only audit trail of sign-ins, edits, publishes and deletions.
export function ActivityLog() {
  const [rows, setRows] = useState<Row[]>([]), [pg, setPg] = useState<Pagination | null>(null), [page, setPage] = useState(1), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get<Row[]>(`/admin/activity?limit=20&page=${page}`); setRows(r.data); setPg(r.pagination ?? null); } catch (e) { setError(errMessage(e)); } finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Activity log</h1>
      {error && <p role="alert" className="mt-4 text-red-500">{error} <button className="underline" onClick={load}>Retry</button></p>}
      {loading ? <p className="mt-6 text-muted">Loading...</p> : rows.length === 0 ? <p className="mt-6 text-muted">No activity recorded yet.</p> : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line/25 bg-surface">
          <table className="w-full">
            <thead className="text-sm text-muted"><tr><th className="p-3 text-start">When</th><th className="p-3 text-start">Who</th><th className="p-3 text-start">Action</th><th className="p-3 text-start">Item</th></tr></thead>
            <tbody className="divide-y divide-line/20">
              {rows.map((r) => <tr key={r._id}><td className="p-3 text-sm text-muted"><time dateTime={r.at}>{new Date(r.at).toLocaleString()}</time></td><td className="p-3">{r.actor?.name ?? "System"}</td><td className="p-3 font-mono text-sm">{r.action}</td><td className="p-3 text-sm text-muted">{r.entityType}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
      {pg && pg.totalPages > 1 && <div className="mt-4 flex items-center gap-3"><button className={btn.ghost} disabled={!pg.hasPreviousPage} onClick={() => setPage(page - 1)}>Previous</button><span className="text-sm text-muted">Page {pg.page} of {pg.totalPages}</span><button className={btn.ghost} disabled={!pg.hasNextPage} onClick={() => setPage(page + 1)}>Next</button></div>}
    </div>
  );
}
