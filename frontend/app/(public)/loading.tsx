export default function Loading() {
  return <div role="status" aria-live="polite" className="mx-auto max-w-7xl px-6 py-24"><div className="h-10 w-2/3 animate-pulse rounded-lg bg-line/15" /><div className="mt-6 h-5 w-1/2 animate-pulse rounded bg-line/15" /><span className="sr-only">Loading</span></div>;
}
