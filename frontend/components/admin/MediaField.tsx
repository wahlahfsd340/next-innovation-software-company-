"use client";
import { useEffect, useState } from "react";
import { AdminMedia, api } from "@/lib/admin-api";
import { MediaLibrary } from "./MediaLibrary";
import { btn, Field, Modal } from "./ui";

// Stores only the media id. Shows a thumbnail fetched from the API.
export function MediaField({ label, value, onChange, error }: { label: string; value: string; onChange: (id: string) => void; error?: string }) {
  const [media, setMedia] = useState<AdminMedia | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!value) { setMedia(null); return; }
    let live = true;
    api.get<AdminMedia>(`/admin/media/${value}`).then((r) => live && setMedia(r.data)).catch(() => live && setMedia(null));
    return () => { live = false; };
  }, [value]);
  return (
    <Field label={label} error={error} group>
      <div className="flex items-center gap-3">
        {media ? <img src={media.url} alt={media.alt} className="h-16 w-16 rounded-lg border border-line/25 object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-lg border border-dashed border-line/40 text-xs text-muted">{value ? "Missing" : "None"}</div>}
        <button type="button" className={btn.ghost} onClick={() => setOpen(true)}>{value ? "Change image" : "Choose image"}</button>
        {value && <button type="button" className={btn.ghost} onClick={() => onChange("")}>Remove</button>}
      </div>
      {open && <Modal title="Choose an image" wide onClose={() => setOpen(false)}><MediaLibrary onSelect={(m) => { onChange(m.id); setOpen(false); }} /></Modal>}
    </Field>
  );
}
