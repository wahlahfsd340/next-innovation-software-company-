"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminApiError, api, errMessage, Pagination } from "@/lib/admin-api";
import { FieldDef, RESOURCES } from "@/lib/admin-config";
import { can } from "@/lib/rbac";
import { useUser } from "./AdminShell";
import { BlocksEditor, Block } from "./BlocksEditor";
import { MediaField } from "./MediaField";
import { btn, Confirm, cx, Field, inputCls, useToast } from "./ui";

type Item = Record<string, unknown> & { id: string; status: string; updatedAt?: string };
type Cat = { title: string; slug: string };
type Seo = { title: string; description: string; noIndex: boolean };
type Val = string | boolean | string[] | Block[] | Cat | Seo;
type Form = Record<string, Val>;

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
function fromItem(f: FieldDef, v: unknown): Val {
  switch (f.type) {
    case "bool": return Boolean(v);
    case "number": return String(v ?? 0);
    case "mediaMulti": return Array.isArray(v) ? (v as { id?: string }[] | string[]).map((x) => (typeof x === "string" ? x : x.id ?? "")) : [];
    case "lines": return Array.isArray(v) ? (v as string[]).join("\n") : "";
    case "links": return Array.isArray(v) ? (v as { platform: string; url: string }[]).map((l) => `${l.platform} | ${l.url}`).join("\n") : "";
    case "blocks": return Array.isArray(v) ? (v as Block[]) : [];
    case "category": { const c = v as Cat | undefined; return { title: c?.title ?? "", slug: c?.slug ?? "" }; }
    case "seo": { const s = v as Partial<Seo> | undefined; return { title: s?.title ?? "", description: s?.description ?? "", noIndex: !!s?.noIndex }; }
    default: return String(v ?? "");
  }
}
// Optional empty values are left out so the API's own defaults apply.
function toPayload(fields: FieldDef[], form: Form) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = form[f.key];
    switch (f.type) {
      case "bool": case "blocks": case "mediaMulti": out[f.key] = v; break;
      case "number": out[f.key] = Math.trunc(Number(v)) || 0; break;
      case "lines": out[f.key] = String(v).split("\n").map((l) => l.trim()).filter(Boolean); break;
      case "links": out[f.key] = String(v).split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0] && p[1]).map((p) => ({ platform: p[0], url: p[1] })); break;
      case "category": { const c = v as Cat; const slug = c.slug.trim() || slugify(c.title); if (c.title.trim() || slug) out[f.key] = { id: slug, title: c.title.trim(), slug }; break; }
      case "seo": { const s = v as Seo; out[f.key] = { ...(s.title.trim() && { title: s.title.trim() }), ...(s.description.trim() && { description: s.description.trim() }), ...(s.noIndex && { noIndex: true }) }; break; }
      default: { const s = String(v).trim(); if (s || f.required) out[f.key] = s; }
    }
  }
  return out;
}

export function ResourceManager({ resource }: { resource: string }) {
  const cfg = RESOURCES[resource], user = useUser(), toast = useToast(), router = useRouter();
  const perm = (a: string) => can(user.role, user.permissions, `${resource}.${a}`);
  const [items, setItems] = useState<Item[]>([]), [pg, setPg] = useState<Pagination | null>(null), [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [edit, setEdit] = useState<{ id?: string; form: Form } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false), [del, setDel] = useState<Item | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get<Item[]>(`/admin/${resource}?limit=20&page=${page}&sort=updatedAt&order=desc`); setItems(r.data); setPg(r.pagination ?? null); }
    catch (e) { if (e instanceof AdminApiError && e.status === 401) router.replace("/admin/login"); setError(errMessage(e)); }
    finally { setLoading(false); }
  }, [resource, page, router]);
  useEffect(() => { load(); }, [load]);

  const blank = (): Form => Object.fromEntries(cfg.fields.map((f) => [f.key, fromItem(f, undefined)]));
  const open = (it?: Item) => { setErrors({}); setEdit(it ? { id: it.id, form: Object.fromEntries(cfg.fields.map((f) => [f.key, fromItem(f, it[f.key])])) } : { form: blank() }); };
  const set = (k: string, v: Val) => setEdit((e) => e && { ...e, form: { ...e.form, [k]: v } });
  const setText = (k: string, v: string) => setEdit((e) => {
    if (!e) return e;
    const form = { ...e.form, [k]: v };
    // New items: keep the web address in step with the title until it is edited by hand.
    if (!e.id && (k === "title" || k === "name") && "slug" in form && (form.slug === "" || form.slug === slugify(String(e.form[k])))) form.slug = slugify(v);
    return { ...e, form };
  });
  function fail(e: unknown) {
    if (e instanceof AdminApiError && e.status === 401) { router.replace("/admin/login"); return; }
    if (e instanceof AdminApiError) setErrors(Object.fromEntries((e.details ?? []).map((d) => [d.field.split(".")[0], d.message])));
    toast(errMessage(e), "error"); // the form stays open with every edit intact
  }
  async function save(publish: boolean) {
    if (!edit) return;
    setBusy(true); setErrors({});
    try {
      const body = toPayload(cfg.fields, edit.form);
      const saved = edit.id ? await api.patch<Item>(`/admin/${resource}/${edit.id}`, body) : await api.post<Item>(`/admin/${resource}`, body);
      setEdit({ id: saved.data.id, form: edit.form });
      if (publish) {
        const p = await api.post<{ revalidated: boolean }>(`/admin/${resource}/${saved.data.id}/publish`);
        if (p.data.revalidated) toast("Published"); else toast("Published; refresh pending", "warn");
      } else toast("Draft saved");
      await load();
    } catch (e) { fail(e); } finally { setBusy(false); }
  }
  async function toggle(it: Item) {
    setBusy(true);
    try {
      const p = await api.post<{ revalidated: boolean }>(`/admin/${resource}/${it.id}/${it.status === "published" ? "unpublish" : "publish"}`);
      toast(it.status === "published" ? (p.data.revalidated ? "Unpublished" : "Unpublished; refresh pending") : (p.data.revalidated ? "Published" : "Published; refresh pending"), p.data.revalidated ? "ok" : "warn");
      await load();
    } catch (e) { fail(e); } finally { setBusy(false); }
  }
  async function remove() {
    if (!del) return;
    setBusy(true);
    try { await api.del(`/admin/${resource}/${del.id}`); toast("Deleted"); setDel(null); await load(); }
    catch (e) { fail(e); } finally { setBusy(false); }
  }

  function renderField(f: FieldDef) {
    const v = edit!.form[f.key], err = errors[f.key], label = f.label + (f.required ? " *" : "");
    switch (f.type) {
      case "textarea": return <Field key={f.key} label={label} error={err} help={f.help}><textarea rows={4} className={inputCls} value={v as string} onChange={(e) => set(f.key, e.target.value)} /></Field>;
      case "lines": case "links": return <Field key={f.key} label={label} error={err} help={f.help}><textarea rows={4} className={inputCls} value={v as string} onChange={(e) => set(f.key, e.target.value)} /></Field>;
      case "number": return <Field key={f.key} label={label} error={err} help={f.help}><input type="number" className={inputCls} value={v as string} onChange={(e) => set(f.key, e.target.value)} /></Field>;
      case "bool": return <label key={f.key} className="flex items-center gap-2"><input type="checkbox" checked={v as boolean} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>;
      case "media": return <MediaField key={f.key} label={f.label} value={v as string} error={err} onChange={(id) => set(f.key, id)} />;
      case "mediaMulti": return (
        <Field key={f.key} label={f.label} error={err} group>
          <div className="space-y-3">{(v as string[]).map((id, i) => <div key={`${id}-${i}`} className="flex items-center gap-2"><div className="flex-1"><MediaField label={`Image ${i + 1}`} value={id} onChange={(n) => set(f.key, (v as string[]).map((x, j) => (j === i ? n : x)))} /></div><button type="button" className={btn.ghost} onClick={() => set(f.key, (v as string[]).filter((_, j) => j !== i))}>Remove</button></div>)}</div>
          <button type="button" className={`${btn.ghost} mt-2`} onClick={() => set(f.key, [...(v as string[]), ""])}>Add image</button>
        </Field>);
      case "blocks": return <Field key={f.key} label={f.label} error={err} group><BlocksEditor value={v as Block[]} onChange={(b) => set(f.key, b)} /></Field>;
      case "category": { const c = v as Cat; return (
        <Field key={f.key} label={label} error={err} group><div className="grid gap-2 sm:grid-cols-2">
          <input aria-label="Category name" placeholder="Category name" className={inputCls} value={c.title} onChange={(e) => set(f.key, { title: e.target.value, slug: c.slug === "" || c.slug === slugify(c.title) ? slugify(e.target.value) : c.slug })} />
          <input aria-label="Category slug" placeholder="category-slug" className={inputCls} value={c.slug} onChange={(e) => set(f.key, { ...c, slug: e.target.value })} /></div></Field>); }
      case "seo": { const s = v as Seo; return (
        <Field key={f.key} label={f.label} error={err} group><div className="space-y-2">
          <input aria-label="Search title" placeholder="Search title (up to 70 characters)" maxLength={70} className={inputCls} value={s.title} onChange={(e) => set(f.key, { ...s, title: e.target.value })} />
          <textarea aria-label="Search description" placeholder="Search description (up to 200 characters)" maxLength={200} rows={2} className={inputCls} value={s.description} onChange={(e) => set(f.key, { ...s, description: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.noIndex} onChange={(e) => set(f.key, { ...s, noIndex: e.target.checked })} />Hide this page from search engines</label></div></Field>); }
      case "slug": return <Field key={f.key} label={label} error={err} help={f.help}><input className={inputCls} value={v as string} onChange={(e) => set(f.key, e.target.value)} /></Field>;
      default: return <Field key={f.key} label={label} error={err} help={f.help}><input className={inputCls} value={v as string} onChange={(e) => (f.key === "title" || f.key === "name" ? setText(f.key, e.target.value) : set(f.key, e.target.value))} /></Field>;
    }
  }

  if (edit) return (
    <form onSubmit={(e) => { e.preventDefault(); save(false); }} className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-semibold">{edit.id ? "Edit" : "New"} {cfg.label.toLowerCase().replace(/s$/, "")}</h1><button type="button" className={btn.ghost} onClick={() => setEdit(null)}>Back to list</button></div>
      {cfg.fields.map(renderField)}
      <div className="sticky bottom-0 flex gap-2 border-t border-line/20 bg-bg py-4">
        {(edit.id ? perm("update") : perm("create")) && <button className={btn.ghost} disabled={busy}>Save draft</button>}
        {perm("publish") && <button type="button" className={btn.primary} disabled={busy} onClick={() => save(true)}>{busy ? "Working..." : "Save and publish"}</button>}
      </div>
    </form>
  );
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-semibold">{cfg.label}</h1>{perm("create") && <button className={btn.primary} onClick={() => open()}>New {cfg.label.toLowerCase().replace(/s$/, "")}</button>}</div>
      {error && <p role="alert" className="mt-4 text-red-500">{error} <button className="underline" onClick={load}>Retry</button></p>}
      {loading ? <p className="mt-6 text-muted">Loading...</p> : items.length === 0 ? <p className="mt-6 text-muted">Nothing here yet. Create your first {cfg.label.toLowerCase().replace(/s$/, "")}.</p> : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line/25 bg-surface">
          <table className="w-full text-start">
            <thead className="text-sm text-muted"><tr><th className="p-3 text-start">Title</th><th className="p-3 text-start">Status</th><th className="p-3 text-start">Updated</th><th className="p-3"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-line/20">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="p-3 font-medium">{String(it[cfg.titleKey] ?? "Untitled")}</td>
                  <td className="p-3"><span className={cx("rounded-full px-2 py-0.5 text-sm", it.status === "published" ? "bg-emerald-500/15 text-emerald-500" : "bg-line/20 text-muted")}>{it.status === "published" ? "Published" : "Draft"}</span></td>
                  <td className="p-3 text-sm text-muted">{it.updatedAt ? new Date(it.updatedAt).toLocaleDateString() : ""}</td>
                  <td className="flex justify-end gap-2 p-3">
                    <button className={btn.ghost} onClick={() => open(it)}>Edit</button>
                    {perm("publish") && <button className={btn.ghost} disabled={busy} onClick={() => toggle(it)}>{it.status === "published" ? "Unpublish" : "Publish"}</button>}
                    {perm("delete") && <button className={btn.ghost} onClick={() => setDel(it)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pg && pg.totalPages > 1 && <div className="mt-4 flex items-center gap-3"><button className={btn.ghost} disabled={!pg.hasPreviousPage} onClick={() => setPage(page - 1)}>Previous</button><span className="text-sm text-muted">Page {pg.page} of {pg.totalPages}</span><button className={btn.ghost} disabled={!pg.hasNextPage} onClick={() => setPage(page + 1)}>Next</button></div>}
      {del && <Confirm title="Delete this item?" message={`"${String(del[cfg.titleKey] ?? "Untitled")}" will be removed${del.status === "published" ? " and taken off the website" : ""}. This cannot be undone.`} confirmLabel="Delete" busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />}
    </div>
  );
}
