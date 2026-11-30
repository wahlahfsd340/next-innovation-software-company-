"use client";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { MediaField } from "./MediaField";
import { btn, Field, inputCls } from "./ui";

export type Block = { id: string; type: string; data: Record<string, unknown> };
const TYPES: Record<string, { label: string; blank: () => Record<string, unknown> }> = {
  heading: { label: "Heading", blank: () => ({ text: "", level: 2 }) },
  richText: { label: "Text", blank: () => ({ html: "" }) },
  button: { label: "Button", blank: () => ({ label: "", href: "/" }) },
  image: { label: "Image", blank: () => ({ mediaId: "", alt: "" }) },
  featureGrid: { label: "Feature cards", blank: () => ({ items: [] }) },
  metrics: { label: "Numbers", blank: () => ({ items: [] }) },
};
const newId = () => Math.random().toString(36).slice(2, 12);
const lines = (v: unknown, a: string, b: string) => (Array.isArray(v) ? (v as Record<string, string>[]).map((i) => `${i[a]} | ${i[b]}`).join("\n") : "");
const parsePairs = (s: string, a: string, b: string) => s.split("\n").map((l) => l.split("|")).filter((p) => p[0]?.trim()).map((p) => ({ [a]: p[0].trim(), [b]: (p[1] ?? "").trim() }));

export function BlocksEditor({ value, onChange }: { value: Block[]; onChange: (b: Block[]) => void }) {
  const [add, setAdd] = useState("richText");
  const patch = (i: number, d: Record<string, unknown>) => onChange(value.map((b, j) => (j === i ? { ...b, data: { ...b.data, ...d } } : b)));
  const move = (i: number, dir: number) => { const j = i + dir; if (j < 0 || j >= value.length) return; const c = [...value]; [c[i], c[j]] = [c[j], c[i]]; onChange(c); };
  return (
    <div className="space-y-3">
      {value.length === 0 && <p className="text-sm text-muted">No content yet. Add a block below.</p>}
      {value.map((b, i) => (
        <div key={b.id} className="rounded-card border border-line/25 p-4">
          <div className="mb-3 flex items-center justify-between"><span className="font-medium">{TYPES[b.type]?.label ?? b.type}</span>
            <span className="flex gap-1">
              <button type="button" aria-label="Move up" className={btn.ghost} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
              <button type="button" aria-label="Move down" className={btn.ghost} disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
              <button type="button" aria-label="Remove block" className={btn.ghost} onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
            </span></div>
          <div className="space-y-3">
            {b.type === "heading" && (<><Field label="Heading text"><input className={inputCls} value={String(b.data.text ?? "")} onChange={(e) => patch(i, { text: e.target.value })} /></Field>
              <Field label="Size"><select className={inputCls} value={Number(b.data.level ?? 2)} onChange={(e) => patch(i, { level: Number(e.target.value) })}><option value={1}>Largest (H1)</option><option value={2}>Large (H2)</option><option value={3}>Medium (H3)</option></select></Field></>)}
            {b.type === "richText" && <Field label="Text" help="Basic formatting only: p, strong, em, lists, links, h2, h3. Anything unsafe is removed on save."><textarea rows={5} className={inputCls} value={String(b.data.html ?? "")} onChange={(e) => patch(i, { html: e.target.value })} /></Field>}
            {b.type === "button" && (<><Field label="Button label"><input className={inputCls} value={String(b.data.label ?? "")} onChange={(e) => patch(i, { label: e.target.value })} /></Field>
              <Field label="Link" help="/contact or https://..."><input className={inputCls} value={String(b.data.href ?? "")} onChange={(e) => patch(i, { href: e.target.value })} /></Field></>)}
            {b.type === "image" && (<><MediaField label="Image" value={String(b.data.mediaId ?? "")} onChange={(id) => patch(i, { mediaId: id })} />
              <Field label="Description for screen readers (alt text)"><input className={inputCls} value={String(b.data.alt ?? "")} onChange={(e) => patch(i, { alt: e.target.value })} /></Field></>)}
            {b.type === "featureGrid" && <Field label="Cards (title | description, one per line)"><textarea rows={5} className={inputCls} defaultValue={lines(b.data.items, "title", "description")} onChange={(e) => patch(i, { items: parsePairs(e.target.value, "title", "description") })} /></Field>}
            {b.type === "metrics" && <Field label="Numbers (label | value, one per line)" help="Only use figures you can verify."><textarea rows={4} className={inputCls} defaultValue={lines(b.data.items, "label", "value")} onChange={(e) => patch(i, { items: parsePairs(e.target.value, "label", "value") })} /></Field>}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <select aria-label="Block type" className={inputCls} value={add} onChange={(e) => setAdd(e.target.value)}>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
        <button type="button" className={btn.ghost} onClick={() => onChange([...value, { id: newId(), type: add, data: TYPES[add].blank() }])}>Add block</button>
      </div>
    </div>
  );
}
