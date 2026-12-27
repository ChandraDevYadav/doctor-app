"use client";

import { useEffect, useState } from "react";
import AdminLayout from "../../components/Admin/AdminLayout";

export default function ClinicSettingsPage() {
  const [form, setForm] = useState({ name: "", timezone: "Asia/Kathmandu" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch("/api/v1/admin/clinic").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load clinic settings.");
      setForm({ name: data.data.clinic.name || "", timezone: data.data.clinic.timezone || "Asia/Kathmandu" });
    }).catch((error) => setMessage(error.message)).finally(() => setLoading(false));
  }, []);
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/v1/admin/clinic", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not save clinic settings.");
      setMessage("Clinic settings saved.");
    } catch (error) { setMessage(error.message); } finally { setSaving(false); }
  };
  return <AdminLayout><div className="mx-auto max-w-3xl space-y-6"><header><h1 className="text-3xl font-bold">Clinic profile</h1><p className="mt-1 text-muted-foreground">Update the clinic name and local timezone.</p></header>{message && <p role="status" className="rounded-xl border bg-card p-3 text-sm">{message}</p>}<form onSubmit={save} className="space-y-5 rounded-2xl border bg-card p-6">{loading ? <p>Loading clinic settings…</p> : <><label className="block space-y-2 text-sm font-medium">Clinic name<input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border bg-background px-3 py-2" /></label><label className="block space-y-2 text-sm font-medium">Timezone<input required maxLength={80} value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full rounded-xl border bg-background px-3 py-2" /></label><button disabled={saving} className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{saving ? "Saving…" : "Save clinic profile"}</button></>}</form></div></AdminLayout>;
}
