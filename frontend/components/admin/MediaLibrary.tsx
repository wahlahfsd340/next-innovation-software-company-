"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdminApiError, AdminMedia, api, errMessage, Pagination, uploadFile } from "@/lib/admin-api";
import { can } from "@/lib/rbac";
import { useUser } from "./AdminShell";
import { btn, Confirm, Field, inputCls, Modal, useToast } from "./ui";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 5 * 1024 * 1024;
function check(f: File) { // usability only: the server enforces the real rules
  if (!TYPES.includes(f.type)) return "Use a JPEG, PNG, WebP or AVIF image.";
  if (f.size > MAX) return "The file is larger than 5 MB.";
  return "";
}

export function MediaLibrary({ onSelect }: { onSelect?: (m: AdminMedia) => void }) {
  const user = useUser(), toast = useToast();
  const [items, setItems] = useState<AdminMedia[]>([]);
  const [pg, setPg] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1), [q, setQ] = useState(""), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null), [upErr, setUpErr] = useState(""), [last, setLast] = useState<File | null>(null);
  const [editing, setEditing] = useState<AdminMedia | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const canUpload = can(user.role, user.permissions, "media.upload");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get<AdminMedia[]>(`/admin/media?page=${page}&limit=20${q ? `&q=${encodeURIComponent(q)}` : ""}`); setItems(r.data); setPg(r.pagination ?? null); }
    catch (e) { setError(errMessage(e)); } finally { setLoading(false); }
  }, [page, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  async function upload(f: File) {
    const bad = check(f);
    if (bad) { setUpErr(bad); return; }
    setUpErr(""); setLast(f); setProgress(0);
    try { const m = await uploadFile("/admin/media", f, {}, setProgress); toast("Image uploaded"); setLast(null); await load(); if (onSelect) onSelect(m); }
    catch (e) { setUpErr(errMessage(e)); } finally { setProgress(null); }
  }
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1"><Field label="Search images"><input className={inputCls} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Title or description" /></Field></div>
        {canUpload && (<>
          <input ref={fileRef} type="file" accept={TYPES.join(",")} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
          <button className={btn.primary} disabled={progress !== null} onClick={() => fileRef.current?.click()}>Upload image</button>
        </>)}
      </div>
      {progress !== null && <div className="mt-3" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><div className="h-2 rounded bg-line/20"><div className="h-2 rounded bg-accent" style={{ width: `${progress}%` }} /></div><p className="mt-1 text-sm text-muted">Uploading {progress}%</p></div>}
      {upErr && <p role="alert" className="mt-3 text-red-500">{upErr} {last && progress === null && <button className="underline" onClick={() => upload(last)}>Retry</button>}</p>}
      {error && <p role="alert" className="mt-4 text-red-500">{error}</p>}
      {loading ? <p className="mt-6 text-muted">Loading images...</p> : items.length === 0 ? <p className="mt-6 text-muted">{q ? "No images match your search." : "No images yet. Upload your first image."}</p> : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}>
              <button onClick={() => (onSelect ? onSelect(m) : setEditing(m))} className="block w-full overflow-hidden rounded-card border border-line/25 bg-surface text-start hover:border-accent">
                {/* plain img: media host is configured at runtime by the API */}
                <img src={m.url} alt={m.alt} loading="lazy" width={m.width} height={m.height} className="aspect-square w-full object-cover" />
                <span className="block truncate px-3 py-2 text-sm">{m.title || m.alt || "Untitled"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {pg && pg.totalPages > 1 && <div className="mt-6 flex items-center gap-3"><button className={btn.ghost} disabled={!pg.hasPreviousPage} onClick={() => setPage(page - 1)}>Previous</button><span className="text-sm text-muted">Page {pg.page} of {pg.totalPages}</span><button className={btn.ghost} disabled={!pg.hasNextPage} onClick={() => setPage(page + 1)}>Next</button></div>}
      {editing && <EditMedia m={editing} onClose={() => setEditing(null)} onChanged={() => { setEditing(null); load(); }} />}
    </div>
  );
}

function EditMedia({ m, onClose, onChanged }: { m: AdminMedia; onClose: () => void; onChanged: () => void }) {
  const user = useUser(), toast = useToast();
  const [f, setF] = useState({ alt: m.alt, title: m.title ?? "", caption: m.caption ?? "", folder: m.folder ?? "" });
  const [busy, setBusy] = useState(false), [confirm, setConfirm] = useState(false), [err, setErr] = useState(""), [pct, setPct] = useState<number | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  async function save() {
    setBusy(true); setErr("");
    try { await api.patch(`/admin/media/${m.id}`, Object.fromEntries(Object.entries(f).filter(([k, v]) => v || k === "alt"))); toast("Image details saved"); onChanged(); }
    catch (e) { setErr(errMessage(e)); setBusy(false); }
  }
  async function replace(file: File) {
    const bad = check(file); if (bad) { setErr(bad); return; }
    setErr(""); setPct(0);
    try { await uploadFile(`/admin/media/${m.id}/replace`, file, {}, setPct); toast("Image replaced"); onChanged(); }
    catch (e) { setErr(errMessage(e)); setPct(null); }
  }
  async function remove() {
    setBusy(true);
    try { await api.del(`/admin/media/${m.id}`); toast("Image deleted"); onChanged(); }
    catch (e) { setConfirm(false); setErr(e instanceof AdminApiError && e.code === "MEDIA_IN_USE" ? "This image is used by content. Remove it from there first." : errMessage(e)); setBusy(false); }
  }
  return (
    <Modal title="Image details" onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <img src={m.url} alt={m.alt} className="w-full rounded-card border border-line/25 object-contain" />
        <div className="space-y-3">
          <Field label="Description for screen readers (alt text)" help="Describe what the image shows."><input className={inputCls} value={f.alt} onChange={(e) => setF({ ...f, alt: e.target.value })} /></Field>
          <Field label="Title"><input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Caption"><input className={inputCls} value={f.caption} onChange={(e) => setF({ ...f, caption: e.target.value })} /></Field>
          <Field label="Folder"><input className={inputCls} value={f.folder} onChange={(e) => setF({ ...f, folder: e.target.value })} /></Field>
          {pct !== null && <p className="text-sm text-muted">Replacing {pct}%</p>}
          {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
          <div className="flex flex-wrap gap-2 pt-2">
            <button className={btn.primary} disabled={busy} onClick={save}>Save details</button>
            {can(user.role, user.permissions, "media.upload") && (<><input ref={replaceRef} type="file" accept={TYPES.join(",")} hidden onChange={(e) => { const x = e.target.files?.[0]; if (x) replace(x); e.target.value = ""; }} /><button className={btn.ghost} disabled={pct !== null} onClick={() => replaceRef.current?.click()}>Replace file</button></>)}
            {can(user.role, user.permissions, "media.delete") && <button className={btn.ghost} disabled={busy} onClick={() => setConfirm(true)}>Delete</button>}
          </div>
        </div>
      </div>
      {confirm && <Confirm title="Delete this image?" message="This cannot be undone. Images used by content cannot be deleted." confirmLabel="Delete image" busy={busy} onConfirm={remove} onCancel={() => setConfirm(false)} />}
    </Modal>
  );
}
