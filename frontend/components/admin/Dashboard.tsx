"use client";
import { useEffect, useState } from "react";
import { api, errMessage } from "@/lib/admin-api";

type Data = { content: Record<string, { published: number; draft: number }>; media: number; newLeads: number; recentActivity: { _id: string; action: string; at: string; actor?: { name: string } }[] };
const LABEL: Record<string, string> = { pages: "Pages", services: "Services", faqs: "FAQs", team: "Team", projects: "Projects", posts: "Blog posts", testimonials: "Testimonials" };

export function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get<Data>("/admin/dashboard").then((r) => setD(r.data)).catch((e) => setError(errMessage(e))); }, []);
  if (error) return <p role="alert" className="text-red-500">{error}</p>;
  if (!d) return <p className="text-muted">Loading dashboard...</p>;
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(d.content).map(([k, v]) => <div key={k} className="rounded-card border border-line/25 bg-surface p-5"><p className="text-muted">{LABEL[k] ?? k}</p><p className="mt-1 font-display text-3xl font-semibold">{v.published}</p><p className="text-sm text-muted">{v.draft} not published</p></div>)}
        <div className="rounded-card border border-line/25 bg-surface p-5"><p className="text-muted">Media files</p><p className="mt-1 font-display text-3xl font-semibold">{d.media}</p></div>
        <div className="rounded-card border border-line/25 bg-surface p-5"><p className="text-muted">New enquiries</p><p className="mt-1 font-display text-3xl font-semibold">{d.newLeads}</p></div>
      </div>
      <h2 className="mt-10 font-display text-xl font-semibold">Recent activity</h2>
      {d.recentActivity.length === 0 ? <p className="mt-2 text-muted">No changes yet. Edit a page or upload an image to get started.</p> : (
        <ul className="mt-3 divide-y divide-line/20 rounded-card border border-line/25 bg-surface">
          {d.recentActivity.map((a) => <li key={a._id} className="flex justify-between gap-4 px-4 py-3"><span>{a.actor?.name ?? "System"}: {a.action}</span><time className="text-sm text-muted" dateTime={a.at}>{new Date(a.at).toLocaleString()}</time></li>)}
        </ul>
      )}
    </div>
  );
}
