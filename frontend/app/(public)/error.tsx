"use client";
import { useApp } from "@/components/providers";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useApp();
  return (
    <div className="mx-auto max-w-xl px-6 py-32">
      <h1 className="font-display text-4xl">{t.errorTitle}</h1><p className="mt-3 text-muted">{t.errorText}</p>
      <button onClick={reset} className="mt-6 rounded-xl bg-primary px-5 py-3 text-white">{t.retry}</button>
    </div>
  );
}
