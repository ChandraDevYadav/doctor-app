"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AccountSettings() {
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", role: "patient", notifications: { email: true, sms: false } });
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v1/account").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load account settings.");
      const user = data.data.user;
      setProfile({ name: user.name || "", email: user.email || "", phone: user.phone || "", role: user.role, notifications: user.notificationPreferences || { email: true, sms: false } });
      setDoctorProfile(data.data.doctorProfile || null);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/v1/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: profile.name, phone: profile.phone, notifications: profile.notifications }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save profile.");
      setMessage("Profile settings saved.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const changePassword = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    if (password.newPassword !== password.confirmPassword) { setError("New passwords do not match."); setBusy(false); return; }
    try {
      const response = await fetch("/api/v1/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: password.currentPassword, newPassword: password.newPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not change password.");
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setMessage("Password changed. Other signed-in sessions have been closed.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return <main className="container mx-auto max-w-4xl px-4 py-12"><p className="text-sm font-semibold uppercase tracking-widest text-primary">Account</p><h1 className="mt-2 text-3xl font-bold">Settings</h1><p className="mt-2 text-muted-foreground">Manage your sign-in details and notification preferences.</p>{loading ? <p className="py-10 text-muted-foreground">Loading settings…</p> : <div className="mt-8 space-y-6">{error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">{error}</p>}{message && <p role="status" className="rounded-xl border border-green-600/20 bg-green-600/5 p-4 text-green-700">{message}</p>}<form onSubmit={saveProfile} className="space-y-4 rounded-2xl border bg-card p-6"><h2 className="text-xl font-bold">Profile</h2><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm font-medium">Full name<input required minLength={2} maxLength={100} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="w-full rounded-xl border bg-background px-3 py-3" /></label><label className="space-y-2 text-sm font-medium">Email<input disabled value={profile.email} className="w-full rounded-xl border bg-muted px-3 py-3 text-muted-foreground" /><span className="block text-xs font-normal text-muted-foreground">Email changes require verification and are not available yet.</span></label><label className="space-y-2 text-sm font-medium">Phone<input type="tel" maxLength={30} value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="w-full rounded-xl border bg-background px-3 py-3" /></label>{doctorProfile && <div className="space-y-2 text-sm font-medium">Approved specialty<div className="rounded-xl border bg-muted px-3 py-3 text-muted-foreground">{doctorProfile.specialization} · {doctorProfile.isApproved}</div></div>}</div><div className="space-y-3"><h3 className="font-semibold">Notification preferences</h3><label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={profile.notifications.email} onChange={(event) => setProfile({ ...profile, notifications: { ...profile.notifications, email: event.target.checked } })} />Email notifications</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={profile.notifications.sms} onChange={(event) => setProfile({ ...profile, notifications: { ...profile.notifications, sms: event.target.checked } })} />SMS notifications</label><p className="text-xs text-muted-foreground">Preferences are saved now; delivery providers still need to be configured.</p></div><Button disabled={busy} className="rounded-xl">{busy ? "Saving…" : "Save profile"}</Button></form><form onSubmit={changePassword} className="space-y-4 rounded-2xl border bg-card p-6"><h2 className="text-xl font-bold">Change password</h2><div className="grid gap-4 sm:grid-cols-3">{[["currentPassword", "Current password"], ["newPassword", "New password"], ["confirmPassword", "Confirm new password"]].map(([key, label]) => <label key={key} className="space-y-2 text-sm font-medium">{label}<input type="password" required minLength={key === "currentPassword" ? 1 : 12} autoComplete={key === "currentPassword" ? "current-password" : "new-password"} value={password[key]} onChange={(event) => setPassword({ ...password, [key]: event.target.value })} className="w-full rounded-xl border bg-background px-3 py-3" /></label>)}</div><p className="text-xs text-muted-foreground">Use at least 12 characters. Changing your password ends your other sessions.</p><Button disabled={busy} variant="outline" className="rounded-xl">Change password</Button></form><p className="text-sm text-muted-foreground">Need account recovery? <Link href="/forgot-password" className="text-primary underline">Request a reset email</Link></p></div>}</main>;
}
