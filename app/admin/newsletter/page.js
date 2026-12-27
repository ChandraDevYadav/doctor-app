"use client";

import { useEffect, useState } from "react";
import AdminLayout from "../../components/Admin/AdminLayout";

export default function NewsletterManagementPage() {
  const [subscribers, setSubscribers] = useState([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const response = await fetch("/api/v1/admin/newsletter?page=1"); const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not load subscribers."); setSubscribers(data.data.subscribers || []); } catch (issue) { setError(issue.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const toggle = async (item) => { const response = await fetch("/api/v1/admin/newsletter", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item._id, subscribed: !item.subscribed }) }); const data = await response.json(); if (!response.ok) { setError(data.message || "Could not update subscription."); return; } await load(); };
  return <AdminLayout><div className="space-y-6"><header><h1 className="text-3xl font-bold">Newsletter subscribers</h1><p className="mt-1 text-muted-foreground">View consented subscriptions and update their status.</p></header>{error && <p role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{error}</p>}<section className="divide-y rounded-2xl border bg-card">{loading ? <p className="p-5">Loading subscribers…</p> : subscribers.length ? subscribers.map((item) => <article key={item._id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{item.email}</p><p className="text-xs text-muted-foreground">{item.source || "website"} · Updated {new Date(item.updatedAt || item.createdAt).toLocaleDateString()}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-muted px-3 py-1 text-xs">{item.subscribed ? "Subscribed" : "Unsubscribed"}</span><button onClick={() => toggle(item)} className="rounded-lg border px-3 py-1.5 text-sm">{item.subscribed ? "Unsubscribe" : "Resubscribe"}</button></div></article>) : <p className="p-5 text-muted-foreground">No newsletter subscribers yet.</p>}</section></div></AdminLayout>;
}
