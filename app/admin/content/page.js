"use client";

import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/Admin/AdminLayout";

const resources = ["departments", "services", "feedback-stories"];
const labels = { departments: "Departments", services: "Services", "feedback-stories": "Feedback stories" };

export default function ContentManagementPage() {
  const [resource, setResource] = useState("departments");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", description: "" });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (selection = resource) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/v1/admin/content/${selection}`); const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load content.");
      const key = selection === "feedback-stories" ? "stories" : selection;
      setItems(data.data[key] || []);
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  }, [resource]);
  useEffect(() => { load(resource); }, [load, resource]);
  const save = async (event) => {
    event.preventDefault(); setMessage("");
    try {
      const response = await fetch(`/api/v1/admin/content/${resource}`, { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, ...(editing ? { id: editing } : {}) }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not save content.");
      setForm({ title: "", description: "" }); setEditing(null); setMessage("Content saved."); await load(resource);
    } catch (error) { setMessage(error.message); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    const response = await fetch(`/api/v1/admin/content/${resource}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item._id }) });
    const data = await response.json(); if (!response.ok) { setMessage(data.message || "Could not delete content."); return; }
    await load(resource);
  };
  return <AdminLayout><div className="space-y-6"><header><h1 className="text-3xl font-bold">Website content</h1><p className="mt-1 text-muted-foreground">Manage published departments, services, and feedback stories.</p></header>{message && <p role="status" className="rounded-xl border bg-card p-3 text-sm">{message}</p>}<div className="flex flex-wrap gap-2">{resources.map((item) => <button key={item} onClick={() => { setResource(item); setEditing(null); setForm({ title: "", description: "" }); }} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${resource === item ? "bg-primary text-primary-foreground" : "bg-card"}`}>{labels[item]}</button>)}</div><form onSubmit={save} className="grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-[1fr_2fr_auto]"><input required minLength={2} maxLength={120} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border bg-background px-3 py-2" /><input maxLength={3000} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-xl border bg-background px-3 py-2" /><button className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">{editing ? "Update" : "Add content"}</button></form><section className="divide-y rounded-2xl border bg-card">{loading ? <p className="p-5">Loading content…</p> : items.length ? items.map((item) => <article key={item._id} className="flex flex-wrap items-start justify-between gap-4 p-5"><div><h2 className="font-semibold">{item.title || item.name}</h2><p className="mt-1 text-sm text-muted-foreground">{item.description}</p></div><div className="flex gap-2"><button onClick={() => { setEditing(item._id); setForm({ title: item.title || item.name || "", description: item.description || "" }); }} className="rounded-lg border px-3 py-1.5 text-sm">Edit</button><button onClick={() => remove(item)} className="rounded-lg border border-destructive/30 px-3 py-1.5 text-sm text-destructive">Delete</button></div></article>) : <p className="p-5 text-muted-foreground">No content in this section yet.</p>}</section></div></AdminLayout>;
}
