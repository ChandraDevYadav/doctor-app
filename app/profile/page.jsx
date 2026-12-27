"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, FileText, Clock3, UserRound, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PatientProfile() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetch("/api/v1/auth/me"), fetch("/api/v1/appointments"), fetch("/api/v1/records"), fetch("/api/v1/notifications")])
      .then(async ([meResponse, appointmentResponse, recordResponse, notificationsResponse]) => {
        const [me, appointmentData, recordData, notificationsData] = await Promise.all([meResponse.json(), appointmentResponse.json(), recordResponse.json(), notificationsResponse.json()]);
        if (!meResponse.ok) throw new Error(me.message || "Could not load your account.");
        if (!appointmentResponse.ok) throw new Error(appointmentData.message || "Could not load appointments.");
        if (!recordResponse.ok) throw new Error(recordData.message || "Could not load medical records.");
        if (!notificationsResponse.ok) throw new Error(notificationsData.message || "Could not load notifications.");
        setUser(me.data.user);
        setAppointments(appointmentData.data.appointments || []);
        setRecords(recordData.data.records || []);
        setNotifications(notificationsData.data.notifications || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const cancelAppointment = async (appointment) => {
    setError("");
    try {
      const response = await fetch(`/api/v1/appointments/${appointment._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not cancel appointment.");
      setAppointments((current) => current.map((item) => item._id === appointment._id ? { ...item, status: "cancelled" } : item));
    } catch (err) { setError(err.message); }
  };

  const markRead = async (notification) => {
    try {
      const response = await fetch("/api/v1/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: notification._id }) });
      if (!response.ok) throw new Error("Could not update notification.");
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item));
    } catch (err) { setError(err.message); }
  };

  return (
    <main className="container mx-auto max-w-6xl px-4 py-12">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Patient portal</p>
          <h1 className="mt-2 text-3xl font-bold">{user ? `Hello, ${user.name}` : "Your care overview"}</h1>
          <p className="mt-2 text-muted-foreground">Your appointments and records shared by your care team.</p>
        </div>
        <Button asChild className="rounded-xl"><Link href="/#appointment">Book an appointment</Link></Button>
      </header>

      {loading && <p className="py-12 text-center text-muted-foreground">Loading your care information…</p>}
      {!loading && error && <div role="alert" className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive"><CircleAlert className="h-5 w-5" />{error}</div>}

      {!loading && !error && <>
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5"><UserRound className="mb-4 h-5 w-5 text-primary" /><p className="text-sm text-muted-foreground">Account</p><p className="mt-1 font-semibold">{user?.email}</p></div>
          <div className="rounded-2xl border bg-card p-5"><CalendarDays className="mb-4 h-5 w-5 text-primary" /><p className="text-sm text-muted-foreground">Appointments</p><p className="mt-1 font-semibold">{appointments.length} visits</p></div>
          <div className="rounded-2xl border bg-card p-5"><FileText className="mb-4 h-5 w-5 text-primary" /><p className="text-sm text-muted-foreground">Shared records</p><p className="mt-1 font-semibold">{records.length} records</p></div>
        </section>

        {notifications.length > 0 && <section className="mb-8 rounded-2xl border bg-card p-6"><h2 className="mb-4 text-xl font-bold">Notifications</h2><div className="divide-y">{notifications.slice(0, 8).map((notification) => <article key={notification._id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className={notification.readAt ? "font-medium" : "font-bold"}>{notification.title}</p><p className="mt-1 text-sm text-muted-foreground">{notification.body}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(notification.createdAt).toLocaleString()}</p></div>{!notification.readAt && <Button variant="outline" size="sm" onClick={() => markRead(notification)}>Mark read</Button>}</article>)}</div></section>}

        <section className="mb-8 rounded-2xl border bg-card p-6">
          <div className="mb-5 flex items-center gap-2"><CalendarDays className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Appointments</h2></div>
          {appointments.length === 0 ? <p className="text-muted-foreground">No appointments yet. Book with an approved doctor when you are ready.</p> : <div className="divide-y">{appointments.map((appointment) => <article key={appointment._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{appointment.doctor?.user?.name || "Doctor"} <span className="font-normal text-muted-foreground">{appointment.doctor?.specialization ? `· ${appointment.doctor.specialization}` : ""}</span></p><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="h-4 w-4" />{new Date(appointment.date).toLocaleDateString()} · {appointment.timeSlot}</p></div><div className="flex items-center gap-3"><span className="w-fit rounded-full bg-muted px-3 py-1 text-sm capitalize">{appointment.status}</span>{["pending", "confirmed"].includes(appointment.status) && <Button variant="outline" size="sm" onClick={() => cancelAppointment(appointment)}>Cancel</Button>}</div></article>)}</div>}
        </section>

        <section className="rounded-2xl border bg-card p-6">
          <div className="mb-5 flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Medical records</h2></div>
          {records.length === 0 ? <p className="text-muted-foreground">Records shared by your care team will appear here.</p> : <div className="space-y-4">{records.map((record) => <article key={record._id} className="rounded-xl border p-4"><div className="flex flex-col justify-between gap-2 sm:flex-row"><h3 className="font-semibold">{record.title}</h3><time className="text-sm text-muted-foreground">{new Date(record.createdAt).toLocaleDateString()}</time></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{record.note}</p></article>)}</div>}
        </section>
      </>}
    </main>
  );
}
