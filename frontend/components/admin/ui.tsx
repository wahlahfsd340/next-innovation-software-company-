"use client";
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
export const inputCls = "w-full rounded-lg border border-line/40 bg-bg px-3 py-2 text-ink placeholder:text-muted focus:border-accent";
export const btn = {
  primary: "rounded-lg bg-primary px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50",
  ghost: "rounded-lg border border-line/40 px-3 py-2 hover:bg-line/10 disabled:opacity-50",
  danger: "rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50",
};

export function Field({ label, error, help, group, children }: { label: string; error?: string; help?: string; group?: boolean; children: ReactNode }) {
  const body = (<><span className="mb-1 block text-sm font-medium">{label}</span>{children}{help && <span className="mt-1 block text-xs text-muted">{help}</span>}{error && <span role="alert" className="mt-1 block text-sm text-red-500">{error}</span>}</>);
  return group ? <div role="group" aria-label={label}>{body}</div> : <label className="block">{body}</label>;
}

export function Modal({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx("max-h-[90vh] w-full overflow-y-auto rounded-card border border-line/30 bg-surface p-6", wide ? "max-w-4xl" : "max-w-lg")}>
        <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-line/10"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}
export function Confirm({ title, message, confirmLabel, busy, onConfirm, onCancel }: { title: string; message: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2"><button className={btn.ghost} onClick={onCancel}>Cancel</button><button autoFocus className={btn.danger} disabled={busy} onClick={onConfirm}>{confirmLabel}</button></div>
    </Modal>
  );
}

type Kind = "ok" | "warn" | "error";
const ToastCtx = createContext<(msg: string, kind?: Kind) => void>(() => undefined);
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: Kind }[]>([]);
  const push = useCallback((msg: string, kind: Kind = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 end-4 z-[60] space-y-2">
        {toasts.map((t) => <div key={t.id} className={cx("max-w-sm rounded-lg px-4 py-3 text-white shadow-lg", t.kind === "ok" && "bg-emerald-600", t.kind === "warn" && "bg-amber-600", t.kind === "error" && "bg-red-600")}>{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
