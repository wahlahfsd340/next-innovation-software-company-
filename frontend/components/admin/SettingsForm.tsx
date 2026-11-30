"use client";
import { useEffect, useState } from "react";
import { AdminApiError, api, errMessage } from "@/lib/admin-api";
import { can } from "@/lib/rbac";
import { useUser } from "./AdminShell";
import { MediaField } from "./MediaField";
import { btn, Field, inputCls, useToast } from "./ui";

type Data = { siteName?: string; logo?: string | null; favicon?: string | null; contactEmail?: string; footerDescription?: string; headerCta?: { label: string; href: string }; socialLinks?: { platform: string; url: string }[]; phoneNumbers?: { label?: string; value: string }[]; offices?: Partial<OfficeRow>[] };
type OfficeRow = { label: string; city: string; country: string; address: string; phone: string; email: string; image: string };
const blankOffice = (): OfficeRow => ({ label: "", city: "", country: "", address: "", phone: "", email: "", image: "" });

export function SettingsForm() {
  const user = useUser(), toast = useToast();
  const [data, setData] = useState<Data | null>(null), [f, setF] = useState({ siteName: "", logo: "", favicon: "", contactEmail: "", footerDescription: "", ctaLabel: "", ctaHref: "", social: "" });
  const [offices, setOffices] = useState<OfficeRow[]>([]), [phones, setPhones] = useState<{ label: string; value: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false), [error, setError] = useState(""), [ready, setReady] = useState(false);
  const editable = can(user.role, user.permissions, "settings.manage");
  useEffect(() => {
    api.get<Data | null>("/admin/settings").then((r) => {
      const d = r.data ?? {}; setData(d);
      setF({ siteName: d.siteName ?? "", logo: d.logo ?? "", favicon: d.favicon ?? "", contactEmail: d.contactEmail ?? "", footerDescription: d.footerDescription ?? "", ctaLabel: d.headerCta?.label ?? "", ctaHref: d.headerCta?.href ?? "", social: (d.socialLinks ?? []).map((s) => `${s.platform} | ${s.url}`).join("\n") });
      setOffices((d.offices ?? []).map((o) => ({ ...blankOffice(), ...o, image: typeof o.image === "string" ? o.image : "" })));
      setPhones((d.phoneNumbers ?? []).map((x) => ({ label: x.label ?? "", value: x.value })));
      setReady(true);
    }).catch((e) => setError(errMessage(e)));
  }, []);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  async function save() {
    setBusy(true); setErrors({});
    const social = f.social.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0] && p[1]).map((p) => ({ platform: p[0], url: p[1] }));
    const body = {
      siteName: f.siteName.trim(), logo: f.logo || null, favicon: f.favicon || null, ...(f.contactEmail.trim() && { contactEmail: f.contactEmail.trim() }),
      ...(f.footerDescription.trim() && { footerDescription: f.footerDescription.trim() }), ...(f.ctaLabel.trim() && f.ctaHref.trim() && { headerCta: { label: f.ctaLabel.trim(), href: f.ctaHref.trim() } }),
      socialLinks: social,
      phoneNumbers: phones.filter((x) => x.value.trim()).map((x) => ({ ...(x.label.trim() && { label: x.label.trim() }), value: x.value.trim() })),
      // Empty optional fields are left out so the API validation only sees what was filled in.
      offices: offices.filter((o) => o.label.trim() && o.city.trim() && o.country.trim()).map((o) => ({ label: o.label.trim(), city: o.city.trim(), country: o.country.trim(), ...(o.address.trim() && { address: o.address.trim() }), ...(o.phone.trim() && { phone: o.phone.trim() }), ...(o.email.trim() && { email: o.email.trim() }), ...(o.image && { image: o.image }) })),
    };
    try { const r = await api.put<{ revalidated: boolean }>("/admin/settings", body); if (r.data.revalidated) toast("Settings saved and live"); else toast("Saved; refresh pending", "warn"); }
    catch (e) { if (e instanceof AdminApiError) setErrors(Object.fromEntries(e.details.map((d) => [d.field.split(".")[0], d.message]))); toast(errMessage(e), "error"); }
    finally { setBusy(false); }
  }
  if (error) return <p role="alert" className="text-red-500">{error}</p>;
  if (!ready) return <p className="text-muted">Loading settings...</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="max-w-2xl space-y-5">
      <h1 className="font-display text-3xl font-semibold">Site settings</h1>
      <p className="text-muted">Changes here go live as soon as you save.</p>
      <Field label="Company name *" error={errors.siteName}><input className={inputCls} value={f.siteName} disabled={!editable} onChange={(e) => set("siteName")(e.target.value)} /></Field>
      <MediaField label="Logo" value={f.logo} error={errors.logo} onChange={set("logo")} />
      <MediaField label="Favicon" value={f.favicon} error={errors.favicon} onChange={set("favicon")} />
      <Field label="Contact email" error={errors.contactEmail}><input type="email" className={inputCls} value={f.contactEmail} disabled={!editable} onChange={(e) => set("contactEmail")(e.target.value)} /></Field>
      <Field label="Footer description" error={errors.footerDescription}><textarea rows={3} className={inputCls} value={f.footerDescription} disabled={!editable} onChange={(e) => set("footerDescription")(e.target.value)} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Header button label"><input className={inputCls} value={f.ctaLabel} disabled={!editable} onChange={(e) => set("ctaLabel")(e.target.value)} /></Field>
        <Field label="Header button link" error={errors.headerCta}><input className={inputCls} value={f.ctaHref} placeholder="/contact" disabled={!editable} onChange={(e) => set("ctaHref")(e.target.value)} /></Field>
      </div>
      <Field label="Social links (platform | link, one per line)" error={errors.socialLinks}><textarea rows={3} className={inputCls} value={f.social} disabled={!editable} onChange={(e) => set("social")(e.target.value)} /></Field>
      <fieldset className="space-y-3"><legend className="mb-1 text-sm font-medium">Phone numbers</legend>
        {phones.map((x, i) => (
          <div key={i} className="flex gap-2">
            <input aria-label="Phone label" placeholder="Label (Sales)" className={inputCls} disabled={!editable} value={x.label} onChange={(e) => setPhones(phones.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
            <input aria-label="Phone number" placeholder="+00 000 000 0000" className={inputCls} disabled={!editable} value={x.value} onChange={(e) => setPhones(phones.map((y, j) => (j === i ? { ...y, value: e.target.value } : y)))} />
            {editable && <button type="button" className={btn.ghost} onClick={() => setPhones(phones.filter((_, j) => j !== i))}>Remove</button>}
          </div>
        ))}
        {editable && <button type="button" className={btn.ghost} onClick={() => setPhones([...phones, { label: "", value: "" }])}>Add phone number</button>}
      </fieldset>
      <fieldset className="space-y-4"><legend className="mb-1 text-sm font-medium">Offices</legend>
        {errors.offices && <p role="alert" className="text-sm text-red-500">{errors.offices}</p>}
        {offices.map((o, i) => {
          const upd = (k: keyof OfficeRow) => (v: string) => setOffices(offices.map((y, j) => (j === i ? { ...y, [k]: v } : y)));
          return (
            <div key={i} className="space-y-3 rounded-card border border-line/25 p-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Label *"><input className={inputCls} disabled={!editable} value={o.label} placeholder="Head office" onChange={(e) => upd("label")(e.target.value)} /></Field>
                <Field label="City *"><input className={inputCls} disabled={!editable} value={o.city} onChange={(e) => upd("city")(e.target.value)} /></Field>
                <Field label="Country *"><input className={inputCls} disabled={!editable} value={o.country} onChange={(e) => upd("country")(e.target.value)} /></Field>
              </div>
              <Field label="Street address"><input className={inputCls} disabled={!editable} value={o.address} onChange={(e) => upd("address")(e.target.value)} /></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Phone"><input className={inputCls} disabled={!editable} value={o.phone} onChange={(e) => upd("phone")(e.target.value)} /></Field>
                <Field label="Email"><input type="email" className={inputCls} disabled={!editable} value={o.email} onChange={(e) => upd("email")(e.target.value)} /></Field>
              </div>
              <MediaField label="Office photo" value={o.image} onChange={upd("image")} />
              {editable && <button type="button" className={btn.ghost} onClick={() => setOffices(offices.filter((_, j) => j !== i))}>Remove office</button>}
            </div>
          );
        })}
        {editable && offices.length < 20 && <button type="button" className={btn.ghost} onClick={() => setOffices([...offices, blankOffice()])}>Add office</button>}
      </fieldset>
      {editable && <button className={btn.primary} disabled={busy}>{busy ? "Saving..." : "Save settings"}</button>}
    </form>
  );
}
