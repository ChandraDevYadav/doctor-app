"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, FilePlus2, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DoctorWorkspace() {
  const [appointments, setAppointments] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/v1/appointments");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load your appointments.");
      setAppointments(data.data.appointments || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const saveNote = async (appointment) => {
    setError("");
    setSaved("");
    const draft = drafts[appointment._id] || {};
    try {
      const response = await fetch("/api/v1/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ appointmentId: appointment._id, title: draft.title, note: draft.note }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save the note.");
      setSaved(appointment._id);
      setDrafts((current) => ({ ...current, [appointment._id]: { title: "", note: "" } }));
    } catch (err) { setError(err.message); }
  };

  const completeAppointment = async (appointment) => {
    setError("");
    try {
      const response = await fetch(`/api/v1/appointments/${appointment._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "completed" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not complete appointment.");
      await loadAppointments();
    } catch (err) { setError(err.message); }
  };

  return (
    <main className="container mx-auto max-w-6xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">Doctor workspace</p>
      <h1 className="mt-2 text-3xl font-bold">Today’s care</h1>
      <p className="mt-2 text-muted-foreground">Review assigned appointments and add visit notes for confirmed or completed visits.</p>
      {error && <div role="alert" className="mt-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive"><CircleAlert className="h-5 w-5" />{error}</div>}
      {loading ? <p className="py-12 text-center text-muted-foreground">Loading appointments…</p> : appointments.length === 0 ? <section className="mt-8 rounded-2xl border bg-card p-8 text-center"><CalendarClock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="font-semibold">No appointments found</p><p className="mt-1 text-sm text-muted-foreground">Approved appointments assigned to you will appear here.</p></section> : <div className="mt-8 space-y-5">{appointments.map((appointment) => <article key={appointment._id} className="rounded-2xl border bg-card p-5"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold">{appointment.patient?.name || "Patient"}</h2><p className="mt-1 text-sm text-muted-foreground">{new Date(appointment.date).toLocaleDateString()} · {appointment.timeSlot}</p></div><div className="flex items-center gap-3"><span className="w-fit rounded-full bg-muted px-3 py-1 text-sm capitalize">{appointment.status}</span>{appointment.status === "confirmed" && <Button type="button" size="sm" variant="outline" onClick={() => completeAppointment(appointment)}>Mark complete</Button>}</div></div>{["confirmed", "completed"].includes(appointment.status) && <div className="mt-5 border-t pt-5"><p className="mb-3 flex items-center gap-2 font-semibold"><FilePlus2 className="h-4 w-4 text-primary" />Add visit note</p><div className="space-y-3"><input value={drafts[appointment._id]?.title || ""} onChange={(e) => setDrafts((current) => ({ ...current, [appointment._id]: { ...current[appointment._id], title: e.target.value } }))} placeholder="Note title" maxLength={120} className="w-full rounded-xl border bg-background px-3 py-2" /><textarea value={drafts[appointment._id]?.note || ""} onChange={(e) => setDrafts((current) => ({ ...current, [appointment._id]: { ...current[appointment._id], note: e.target.value } }))} placeholder="Document the visit for the patient record" maxLength={12000} rows={4} className="w-full rounded-xl border bg-background px-3 py-2" /><div className="flex items-center gap-3"><Button type="button" onClick={() => saveNote(appointment)} disabled={!drafts[appointment._id]?.title || !drafts[appointment._id]?.note} className="rounded-xl">Save note</Button>{saved === appointment._id && <p role="status" className="text-sm text-green-700">Note saved to the patient record.</p>}</div></div></div>}</article>)}</div>}
    </main>
  );
}
