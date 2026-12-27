"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ResetPassword() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("token") || "";
    setToken(value);
    if (value) window.history.replaceState(null, "", "/reset-password");
  }, []);
  const submit = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, newPassword: password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not reset your password.");
      setMessage(data.message);
      setTimeout(() => router.replace("/login"), 1500);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen flex items-center justify-center bg-background p-4"><section className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-xl"><h1 className="text-2xl font-bold">Choose a new password</h1><p className="mt-3 text-sm text-muted-foreground">Use at least 12 characters. The reset link works once and expires after 15 minutes.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}{message && <p role="status" className="mt-5 rounded-xl bg-green-600/10 p-3 text-sm text-green-800">{message}</p>}{token ? <form onSubmit={submit} className="mt-6 space-y-4"><label className="block space-y-2 text-sm font-medium">New password<input type="password" minLength={12} maxLength={128} autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border bg-background px-3 py-3" /></label><label className="block space-y-2 text-sm font-medium">Confirm password<input type="password" minLength={12} maxLength={128} autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} className="w-full rounded-xl border bg-background px-3 py-3" /></label><Button disabled={busy} className="w-full rounded-xl">{busy ? "Saving…" : "Reset password"}</Button></form> : <p className="mt-5 text-sm text-destructive">This reset link is missing or invalid. <Link href="/forgot-password" className="underline">Request another link.</Link></p>}</section></main>;
}
