"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarDays, Loader2 } from "lucide-react";
import { getServices } from "../../services/contentService";

export default function ServiceDetailPage() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getServices().then((services) => {
      if (active) setService(services.find((item) => item._id === id) || null);
    }).catch(() => { if (active) setService(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <main className="grid min-h-[55vh] place-content-center justify-items-center gap-3"><Loader2 className="h-8 w-8 animate-spin text-primary" /><p>Loading service…</p></main>;
  if (!service) return <main className="mx-auto grid min-h-[55vh] max-w-xl content-center justify-items-center gap-4 px-5 text-center"><h1 className="text-3xl font-bold">Service not found</h1><p className="text-muted-foreground">This service may have been removed or is no longer published.</p><Button asChild><Link href="/service">Browse services</Link></Button></main>;

  return <main className="container mx-auto max-w-5xl px-4 py-12 sm:py-16">
    <Link href="/service" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> All services</Link>
    <article className="overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="relative h-64 sm:h-96">{service.image && <Image src={service.image} alt={service.title} fill sizes="(max-width: 768px) 100vw, 960px" className="object-cover" />}</div>
      <div className="p-6 sm:p-10"><p className="text-sm font-semibold uppercase tracking-widest text-primary">Clinic service</p><h1 className="mt-2 text-3xl font-bold sm:text-5xl">{service.title}</h1><p className="mt-5 whitespace-pre-line text-base leading-7 text-muted-foreground">{service.description || "Contact the clinic to learn about this service and the available care team."}</p>
        <div className="mt-8 rounded-2xl border bg-muted/30 p-5"><h2 className="font-bold">Request an appointment</h2><p className="mt-2 text-sm text-muted-foreground">Choose an approved clinician and an available time. The clinic will confirm your request.</p><Button asChild className="mt-5 rounded-xl"><Link href="/#appointment"><CalendarDays className="mr-2 h-4 w-4" />Choose a time</Link></Button></div>
      </div>
    </article>
  </main>;
}