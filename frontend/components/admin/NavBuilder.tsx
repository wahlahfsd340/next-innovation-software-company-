"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminApiError, api, errMessage } from "@/lib/admin-api";
import { can } from "@/lib/rbac";
import { useUser } from "./AdminShell";
import { btn, cx, Field, inputCls, useToast } from "./ui";

type Node = { id: string; label: string; href: string; type: string; target: string; visible: boolean; children: Node[]; [k: string]: unknown };
type Path = number[];
const PLACEMENTS = [["header", "Header"], ["footer", "Footer"], ["utility", "Top strip"]] as const;
const blank = (): Node => ({ id: Math.random().toString(36).slice(2, 12), label: "", href: "/", type: "internal", target: "_self", visible: true, children: [] });
// Immutable tree helpers addressed by index path.
const updateAt = (items: Node[], [i, ...rest]: Path, fn: (n: Node) => Node | null): Node[] =>
  items.flatMap((n, idx) => (idx !== i ? [n] : rest.length ? [{ ...n, children: updateAt(n.children, rest, fn) }] : [fn(n)].filter((x): x is Node => !!x)));
const moveAt = (items: Node[], [i, ...rest]: Path, dir: number): Node[] => {
  if (rest.length) return items.map((n, idx) => (idx === i ? { ...n, children: moveAt(n.children, rest, dir) } : n));
  const j = i + dir; if (j < 0 || j >= items.length) return items;
  const c = [...items]; [c[i], c[j]] = [c[j], c[i]]; return c;
};
const withOrder = (items: Node[]): Node[] => items.map((n, i) => ({ ...n, order: i, children: withOrder(n.children) }));

export function NavBuilder() {
  const user = useUser(), toast = useToast();
  const [placement, setPlacement] = useState<string>("header");
  const [items, setItems] = useState<Node[]>([]), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState(""), [saveErr, setSaveErr] = useState("");
  const editable = can(user.role, user.permissions, "navigation.manage");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get<{ draftItems: Node[]; items: Node[] }>(`/admin/navigation/${placement}`); setItems(r.data.draftItems.length ? r.data.draftItems : r.data.items); }
    catch (e) { setError(errMessage(e)); } finally { setLoading(false); }
  }, [placement]);
  useEffect(() => { load(); }, [load]);

  async function save(publish: boolean) {
    setBusy(true); setSaveErr("");
    try {
      await api.put(`/admin/navigation/${placement}`, { items: withOrder(items) });
      if (publish) { const p = await api.post<{ revalidated: boolean }>(`/admin/navigation/${placement}/publish`); if (p.data.revalidated) toast("Menu published"); else toast("Published; refresh pending", "warn"); }
      else toast("Draft saved");
    } catch (e) { setSaveErr(e instanceof AdminApiError && e.details.length ? `${e.message} ${e.details.map((d) => d.message).join(" ")}` : errMessage(e)); } // edits stay on screen
    finally { setBusy(false); }
  }
  function row(n: Node, path: Path) {
    const depth = path.length, up = (patch: Partial<Node>) => setItems(updateAt(items, path, (x) => ({ ...x, ...patch })));
    return (
      <li key={n.id} className={cx("rounded-card border border-line/25 bg-surface p-3", depth > 1 && "mt-2")}>
        <div className="grid gap-2 md:grid-cols-[1fr_1fr_8rem_8rem]">
          <input aria-label="Label" placeholder="Label" className={inputCls} value={n.label} disabled={!editable} onChange={(e) => up({ label: e.target.value })} />
          <input aria-label="Link" placeholder="/about or https://..." className={inputCls} value={n.href} disabled={!editable} onChange={(e) => up({ href: e.target.value })} />
          <select aria-label="Link type" className={inputCls} value={n.type === "external" ? "external" : "internal"} disabled={!editable} onChange={(e) => up({ type: e.target.value })}><option value="internal">This site</option><option value="external">External</option></select>
          <select aria-label="Opens in" className={inputCls} value={n.target} disabled={!editable} onChange={(e) => up({ target: e.target.value })}><option value="_self">Same tab</option><option value="_blank">New tab</option></select>
        </div>
        {editable && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={n.visible} onChange={(e) => up({ visible: e.target.checked })} />Visible</label>
            <button type="button" aria-label="Move up" className={btn.ghost} onClick={() => setItems(moveAt(items, path, -1))}><ArrowUp size={14} /></button>
            <button type="button" aria-label="Move down" className={btn.ghost} onClick={() => setItems(moveAt(items, path, 1))}><ArrowDown size={14} /></button>
            {depth < 3 && <button type="button" className={btn.ghost} onClick={() => setItems(updateAt(items, path, (x) => ({ ...x, children: [...x.children, blank()] })))}><Plus size={14} className="inline" /> Sub-link</button>}
            <button type="button" aria-label="Delete item" className={btn.ghost} onClick={() => setItems(updateAt(items, path, () => null))}><Trash2 size={14} /></button>
          </div>
        )}
        {n.children.length > 0 && <ul className="ms-6 mt-2">{n.children.map((c, i) => row(c, [...path, i]))}</ul>}
      </li>
    );
  }
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold">Navigation</h1>
      <p className="mt-1 text-muted">Top-level items with sub-links become a dropdown menu on the website (up to 3 levels).</p>
      <div role="tablist" aria-label="Menu location" className="mt-5 flex gap-2">{PLACEMENTS.map(([k, l]) => <button key={k} role="tab" aria-selected={placement === k} className={cx(btn.ghost, placement === k && "border-primary bg-primary/10")} onClick={() => setPlacement(k)}>{l}</button>)}</div>
      {error && <p role="alert" className="mt-4 text-red-500">{error} <button className="underline" onClick={load}>Retry</button></p>}
      {loading ? <p className="mt-6 text-muted">Loading menu...</p> : (
        <>
          {items.length === 0 && <p className="mt-6 text-muted">This menu is empty. Add your first link.</p>}
          <ul className="mt-6 space-y-2">{items.map((n, i) => row(n, [i]))}</ul>
          {editable && <button className={`${btn.ghost} mt-4`} onClick={() => setItems([...items, blank()])}><Plus size={14} className="inline" /> Add menu item</button>}
          {saveErr && <p role="alert" className="mt-4 text-red-500">{saveErr}</p>}
          {editable && <div className="mt-6 flex gap-2 border-t border-line/20 pt-4"><button className={btn.ghost} disabled={busy} onClick={() => save(false)}>Save draft</button><button className={btn.primary} disabled={busy} onClick={() => save(true)}>{busy ? "Working..." : "Save and publish"}</button></div>}
        </>
      )}
    </div>
  );
}
