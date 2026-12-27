"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Filter, Search, SlidersHorizontal, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DoctorDirectory() {
  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v1/patients/doctors")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load doctors.");
        setDoctors(data.data.doctors || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const specialties = useMemo(() => [...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [doctors]);
  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = doctors.filter((doctor) => {
      const matchesQuery = `${doctor.userId?.name || ""} ${doctor.specialization || ""}`.toLowerCase().includes(normalizedQuery);
      return matchesQuery && (specialty === "all" || doctor.specialization === specialty);
    });
    if (sortBy === "fee-low") filtered.sort((a, b) => Number(a.fees || 0) - Number(b.fees || 0));
    if (sortBy === "experience-high") filtered.sort((a, b) => Number(b.experience || 0) - Number(a.experience || 0));
    return filtered;
  }, [doctors, query, specialty, sortBy]);

  return <main className="min-h-[70vh]">
    <section className="mesh-panel relative overflow-hidden border-b border-border/40 px-4 py-14 sm:px-6 sm:py-20">
      <div className="container relative mx-auto max-w-7xl">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className="max-w-3xl">
          <p className="section-kicker"><Sparkles className="h-3.5 w-3.5" /> Care team</p>
          <h1 className="section-heading mt-5">Find a doctor who <span className="text-gradient">fits your needs</span></h1>
          <p className="section-copy mt-4 max-w-2xl">Explore clinic-approved clinicians by specialty, experience, and visit fee. Choose a profile to learn more or request a time.</p>
        </motion.div>
      </div>
    </section>

    <section className="container mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="glass-card grid gap-3 rounded-[1.5rem] p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:p-4">
        <label className="relative block min-w-0"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input aria-label="Search doctors" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a name or specialty" className="field-glass h-12 w-full pl-11 pr-4 text-sm" /></label>
        <label className="relative block"><Filter className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><select aria-label="Filter by specialty" value={specialty} onChange={(event) => setSpecialty(event.target.value)} className="field-glass h-12 w-full appearance-none pl-11 pr-9 text-sm sm:min-w-52"><option value="all">All specialties</option>{specialties.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label className="relative block"><SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><select aria-label="Sort doctors" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="field-glass h-12 w-full appearance-none pl-11 pr-9 text-sm sm:min-w-52"><option value="recommended">Recommended</option><option value="experience-high">Most experience</option><option value="fee-low">Lowest visit fee</option></select></label>
      </div>

      <div className="mb-5 mt-6 flex items-center justify-between gap-4"><p className="text-sm text-muted-foreground">{loading ? "Loading clinician profiles…" : error ? "" : `${visible.length} ${visible.length === 1 ? "clinician" : "clinicians"} found`}</p>{specialty !== "all" || query || sortBy !== "recommended" ? <button type="button" onClick={() => { setQuery(""); setSpecialty("all"); setSortBy("recommended"); }} className="text-xs font-semibold text-primary hover:underline">Reset filters</button> : null}</div>
      {error && <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>}
      {loading && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-[410px] animate-pulse rounded-[1.75rem] border border-border/50 bg-card/60" />)}</div>}
      {!loading && !error && visible.length === 0 && <div className="surface-card mx-auto max-w-2xl p-10 text-center"><UserRound className="mx-auto mb-4 h-9 w-9 text-muted-foreground" /><h2 className="text-lg font-bold">{doctors.length ? "No clinicians match those filters" : "No approved doctor profiles yet"}</h2><p className="mt-2 text-sm text-muted-foreground">{doctors.length ? "Try another name or specialty, or reset the filters." : "Approved clinician profiles will appear here when the clinic publishes them."}</p></div>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((doctor, index) => <motion.article key={doctor._id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, delay: index * .04 }} whileHover={{ y: -5 }} className="surface-card group overflow-hidden">
          <div className="image-shine relative aspect-[1.25] overflow-hidden bg-muted">
            <Image src={doctor.userId?.profileImage || "/doc.jpg"} alt={doctor.userId?.name || "Clinic doctor"} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.045]" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-emerald-500/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-lg"><span className="h-1.5 w-1.5 rounded-full bg-white" /> Clinic approved</span>
            <div className="absolute inset-x-5 bottom-4 text-white"><h2 className="text-xl font-bold">{doctor.userId?.name}</h2><p className="mt-1 text-sm text-white/80">{doctor.specialization}</p></div>
          </div>
          <div className="space-y-5 p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border/60 bg-background/60 p-3"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted-foreground">Experience</p><p className="mt-1 text-sm font-bold">{doctor.experience || 0} years</p></div>
              <div className="rounded-2xl border border-border/60 bg-background/60 p-3"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted-foreground">Visit fee</p><p className="mt-1 text-sm font-bold">NPR {doctor.fees || 0}</p></div>
            </div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="h-4 w-4 text-primary" />{doctor.availability?.length ? "Weekly schedule published" : "Ask the clinic about available times"}</p>
            <div className="flex gap-2">
              <Button asChild className="shine-button flex-1 rounded-xl text-white"><Link href="/#appointment">Request a visit <ArrowUpRight className="ml-1 h-4 w-4" /></Link></Button>
              <Button asChild variant="outline" className="rounded-xl border-primary/20 text-primary"><Link href={`/pages/doctordetail?id=${encodeURIComponent(doctor._id)}`}>Details</Link></Button>
            </div>
          </div>
        </motion.article>)}
      </div>
    </section>
  </main>;
}
