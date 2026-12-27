"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getFeedbackStories } from "../services/contentService";

export default function BlogPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getFeedbackStories().then((data) => setStories(data || [])).finally(() => setLoading(false)); }, []);
  return <main className="container mx-auto max-w-6xl px-4 py-14 sm:py-20">
    <header className="mx-auto mb-12 max-w-2xl text-center"><p className="text-sm font-semibold uppercase tracking-widest text-primary">Clinic journal</p><h1 className="mt-3 text-4xl font-bold tracking-tight">Stories and updates</h1><p className="mt-4 text-muted-foreground">Clinic news, care information, and updates from our team.</p></header>
    {loading ? <p className="py-12 text-center text-muted-foreground">Loading stories…</p> : stories.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{stories.map((story) => <article key={story._id} className="rounded-2xl border bg-card p-6 shadow-sm"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Swasthya update</p><h2 className="mt-3 text-xl font-bold">{story.title}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{story.description || story.message || "An update from the Swasthya care team."}</p></article>)}</div> : <section className="rounded-2xl border bg-card p-8 text-center"><h2 className="font-bold">No stories published yet</h2><p className="mt-2 text-sm text-muted-foreground">Check back for clinic news and care updates.</p></section>}
    <div className="mt-10 text-center"><Link href="/" className="font-semibold text-primary hover:underline">Back to home</Link></div>
  </main>;
}