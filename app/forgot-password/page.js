"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/v1/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not request a reset email.");
      setMessage(data.message);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen flex items-center justify-center bg-background p-4"><section className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-xl"><h1 className="text-2xl font-bold">Account recovery</h1><p className="mt-3 text-sm text-muted-foreground">We’ll email a one-time reset link if email recovery is configured for your clinic.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}{message && <p role="status" className="mt-5 rounded-xl bg-green-600/10 p-3 text-sm text-green-800">{message}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><label className="block space-y-2 text-sm font-medium">Account email<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border bg-background px-3 py-3" /></label><Button disabled={busy} className="w-full rounded-xl">{busy ? "Sending…" : "Send reset link"}</Button></form><p className="mt-6 text-center text-sm"><Link href="/login" className="text-primary underline">Return to sign in</Link></p></section></main>;
}
