"use client";

import { useEffect, useState } from "react";
import { Bot, CircleAlert, Loader2, Send, ShieldCheck, UserRound } from "lucide-react";

export default function HealthAssistantPage() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [shareConsent, setShareConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(null);
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    fetch("/api/v1/ai/assistant").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not check assistant setup.");
      setConfigured(Boolean(data.data.configured));
      setProvider(data.data.provider || null);
    }).catch(() => setConfigured(false));
  }, []);

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    if (!shareConsent) {
      setError("Please confirm that this chat message may be sent to OpenAI before continuing.");
      return;
    }
    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-12), consentToProvider: shareConsent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "The assistant could not answer right now.");
      setMessages((current) => [...current, { role: "assistant", content: data.data.answer }]);
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setBusy(false);
    }
  };

  return <main className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
    <div className="mb-7 flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20"><Bot className="h-6 w-6" /></div>
      <div><p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Swasthya assistant</p><h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">General health information</h1><p className="mt-2 max-w-2xl text-muted-foreground">Ask a general health question or get help preparing questions for your clinician.</p></div>
    </div>

    <section className="overflow-hidden rounded-3xl border bg-card shadow-xl shadow-slate-900/5">
      <div aria-live="polite" className="min-h-[360px] max-h-[58vh] space-y-4 overflow-y-auto bg-gradient-to-br from-primary/[.035] via-transparent to-accent/[.045] p-4 sm:p-7">
        {messages.length === 0 && <div className="mx-auto mt-16 max-w-md text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck className="h-7 w-7" /></div><h2 className="text-lg font-semibold">A starting point for health questions</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">This assistant offers general educational information. It cannot diagnose, prescribe, or replace care from a qualified clinician.</p></div>}
        {messages.map((message, index) => <article key={`${message.role}-${index}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
          {message.role === "assistant" && <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot className="h-4 w-4" /></div>}
          <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "rounded-br-md bg-gradient-to-br from-primary to-blue-500 text-white shadow-md shadow-primary/15" : "rounded-bl-md border bg-background/90"}`}>{message.content}</p>
          {message.role === "user" && <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"><UserRound className="h-4 w-4" /></div>}
        </article>)}
        {busy && <div className="flex items-center gap-3 text-sm text-muted-foreground"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot className="h-4 w-4" /></div><Loader2 className="h-4 w-4 animate-spin" />Preparing a response…</div>}
      </div>

      <form onSubmit={sendMessage} className="space-y-4 border-t bg-background/80 p-4 sm:p-6">
        {configured === false && <p role="status" className="rounded-xl border border-amber-500/20 bg-amber-500/[.06] p-3 text-sm text-muted-foreground">AI is not configured yet. The rest of the clinic app is available; this assistant will activate after the server gets a <code className="font-semibold">GEMINI_API_KEY</code> or <code className="font-semibold">OPENAI_API_KEY</code>.</p>}
        {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary/10 bg-primary/[.035] p-3 text-xs leading-5 text-muted-foreground"><input type="checkbox" checked={shareConsent} onChange={(event) => setShareConsent(event.target.checked)} className="mt-1 accent-primary" /><span>I understand that messages in this chat are sent to {provider || "the configured AI provider"} to generate replies. I will avoid names and other identifying details. I can clear the chat below.</span></label>
        <div className="flex items-end gap-3"><label className="sr-only" htmlFor="assistant-message">Your health question</label><textarea id="assistant-message" value={draft} onChange={(event) => setDraft(event.target.value)} disabled={configured !== true} maxLength={2000} rows={2} placeholder={configured === true ? "Ask a general health question…" : "Assistant waiting for API configuration…"} className="min-h-14 flex-1 resize-y rounded-2xl border bg-background px-4 py-3 outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60" /><button type="submit" disabled={configured !== true || busy || !draft.trim()} className="flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-primary px-5 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-4 w-4" /><span className="hidden sm:inline">Send</span></button></div>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">Not for emergencies. For severe or urgent symptoms, contact local emergency care.</p><button type="button" onClick={() => { setMessages([]); setError(""); }} disabled={!messages.length || busy} className="text-xs font-medium text-primary underline-offset-4 hover:underline disabled:opacity-40">Clear this chat</button></div>
      </form>
    </section>
  </main>;
}
