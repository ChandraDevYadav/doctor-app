"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, HeartPulse, Loader2, Sparkles } from "lucide-react";
import { getServices } from "../../services/contentService";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices()
      .then((data) => setServices(data || []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  return <section className="mesh-panel relative overflow-hidden px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
    <div className="container relative mx-auto max-w-7xl">
      <div className="mb-12 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="section-kicker"><HeartPulse className="h-3.5 w-3.5" /> Care that moves with you</p>
          <h2 className="section-heading mt-5">Small steps. <span className="text-gradient">Better care.</span></h2>
          <p className="section-copy mt-4">From your first visit to the follow-up, keep the details clear and the next step close.</p>
        </div>
        <Link href="/service" className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-5 py-3 text-sm font-bold text-primary shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">Explore services <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      {loading ? <div className="flex min-h-64 items-center justify-center gap-3 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin text-primary" /> Loading clinic services…</div> : services.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => <motion.article key={service._id || service.title} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .45, delay: index * .06 }} whileHover={{ y: -6 }} className="surface-card group overflow-hidden">
          <div className="image-shine relative aspect-[1.58] overflow-hidden bg-primary/5">
            <Image src={service.image || "/s1.jpg"} alt={service.title || "Clinic service"} fill sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.055]" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/30 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-lg"><Sparkles className="h-3.5 w-3.5" /> Swasthya care</span>
          </div>
          <div className="p-6 sm:p-7">
            <h3 className="text-xl font-bold tracking-tight">{service.title}</h3>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
            <Link href={`/servicedetail/${service._id || "general"}`} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary transition-all group-hover:gap-3">View service <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </motion.article>)}
      </div> : <div className="surface-card mx-auto max-w-2xl p-8 text-center"><h3 className="text-lg font-bold">Clinic services are being updated</h3><p className="mt-2 text-sm text-muted-foreground">You can still explore the care team and request a visit.</p><Link href="/pages/doctor" className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">Meet the doctors <ArrowUpRight className="h-4 w-4" /></Link></div>}
    </div>
  </section>;
}
