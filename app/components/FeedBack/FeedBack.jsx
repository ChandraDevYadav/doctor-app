"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MessageSquareText, Newspaper, Sparkles } from "lucide-react";
import { getFeedbackStories } from "../../services/contentService";

export default function FeedbackPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeedbackStories()
      .then((data) => setStories(data || []))
      .catch(() => setStories([]))
      .finally(() => setLoading(false));
  }, []);

  return <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
    <div className="container mx-auto max-w-7xl">
      <div className="mb-12 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="section-kicker"><Newspaper className="h-3.5 w-3.5" /> Notes from the clinic</p>
          <h2 className="section-heading mt-5">Stories, updates, <span className="text-gradient">and care tips</span></h2>
          <p className="section-copy mt-4">A closer look at what is happening across the clinic and the ways we care for our community.</p>
        </div>
        <Link href="/blog" className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-5 py-3 text-sm font-bold text-primary shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10">Visit the blog <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-[410px] animate-pulse rounded-[1.75rem] border border-border/50 bg-card/60" />)}</div> : stories.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story, index) => <motion.article key={story._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .45, delay: index * .07 }} whileHover={{ y: -5 }} className="surface-card group flex overflow-hidden">
          <div className="flex w-full flex-col">
            <div className="image-shine relative aspect-[1.65] overflow-hidden bg-primary/5">
              <Image src={story.image || "/f1.jpg"} alt={story.title || "Clinic story"} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/35 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-lg"><Sparkles className="h-3 w-3" /> Clinic journal</span>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-primary">{story.edited || "Swasthya update"}</p>
              <h3 className="mt-3 line-clamp-2 text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-primary">{story.title}</h3>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{story.description}</p>
              <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                <Link href={story.link || "/blog"} className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-all hover:gap-3">Read the story <ArrowUpRight className="h-4 w-4" /></Link>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><MessageSquareText className="h-3.5 w-3.5" />{story.commentsCount || 0}</span>
              </div>
            </div>
          </div>
        </motion.article>)}
      </div> : <div className="surface-card mx-auto max-w-2xl p-8 text-center"><h3 className="text-lg font-bold">Clinic stories are on the way</h3><p className="mt-2 text-sm text-muted-foreground">Check back for health news and updates from the care team.</p></div>}
    </div>
  </section>;
}
