"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Mail, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NewsLetter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState({ busy: false, error: "", success: "" });

  const subscribe = async (event) => {
    event.preventDefault();
    setStatus({ busy: true, error: "", success: "" });
    try {
      const response = await fetch("/api/v1/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not subscribe.");
      setEmail("");
      setConsent(false);
      setStatus({ busy: false, error: "", success: data.message });
    } catch (error) { setStatus({ busy: false, error: error.message, success: "" }); }
  };

  return <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-primary" />
    <div className="absolute -right-28 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10 bg-cyan-300/10 blur-3xl" />
    <div className="absolute -bottom-48 left-0 h-[30rem] w-[30rem] rounded-full bg-primary/25 blur-3xl" />
    <div className="container relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_.9fr] lg:gap-16">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.08] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[.2em] text-cyan-100"><Sparkles className="h-3.5 w-3.5" /> In your inbox, occasionally</p>
        <h2 className="mt-5 max-w-2xl text-3xl font-extrabold tracking-[-.04em] text-white sm:text-4xl lg:text-5xl">Good health reads <span className="text-cyan-200">well.</span></h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/70 sm:text-lg">Clinic updates, practical wellness notes, and news from your local care team.</p>
      </div>
      <form onSubmit={subscribe} className="rounded-[1.75rem] border border-white/15 bg-white/[.09] p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-2xl sm:p-7">
        <label htmlFor="newsletter-email" className="mb-2 block text-sm font-semibold text-white">Email address</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="newsletter-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="field-glass h-12 w-full border-white/15 bg-white/95 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white" />
          </div>
          <Button type="submit" disabled={status.busy || !consent} className="shine-button h-12 rounded-xl px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{status.busy ? "Subscribing…" : "Subscribe"}<ArrowUpRight className="ml-1 h-4 w-4" /></Button>
        </div>
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-white/70"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-cyan-300" /><span>I agree to receive email updates from this clinic. I can ask to unsubscribe at any time.</span></label>
        {status.error && <p role="alert" className="mt-3 text-sm text-rose-200">{status.error}</p>}
        {status.success && <p role="status" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-200"><CheckCircle2 className="h-4 w-4" />{status.success}</p>}
      </form>
    </div>
  </section>;
}
