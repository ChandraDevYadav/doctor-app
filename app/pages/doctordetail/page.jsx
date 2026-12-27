"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DoctorDetails() {
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) { setError("Choose a doctor from the directory to see their profile."); setLoading(false); return; }
    fetch(`/api/v1/patients/doctors/${encodeURIComponent(id)}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load this doctor profile.");
      setDoctor(data.data.doctor);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);
  return <main className="container mx-auto max-w-5xl px-4 py-12">{loading ? <p className="py-16 text-center text-muted-foreground">Loading doctor profile…</p> : error ? <section className="rounded-2xl border bg-card p-8 text-center"><p role="alert" className="text-muted-foreground">{error}</p><Button asChild className="mt-5 rounded-xl"><Link href="/pages/doctor">Browse doctors</Link></Button></section> : doctor && <section className="grid overflow-hidden rounded-3xl border bg-card md:grid-cols-[minmax(240px,360px)_1fr]"><div className="relative min-h-80 bg-muted">{doctor.profileImage ? <Image src={doctor.profileImage} alt={doctor.name} fill unoptimized className="object-cover" /> : <Image src="/doc.jpg" alt="" fill className="object-cover" />}</div><div className="space-y-5 p-6 md:p-10"><p className="text-sm font-semibold uppercase tracking-widest text-primary">Doctor profile</p><div><h1 className="text-3xl font-bold">{doctor.name}</h1><p className="mt-2 text-lg text-primary">{doctor.specialization}</p></div><p className="text-muted-foreground">{doctor.experience} years of experience</p><p className="font-semibold">Consultation fee: NPR {doctor.fees}</p><p className="text-sm text-muted-foreground">{doctor.clinicName}</p><Button asChild className="rounded-xl"><Link href="/#appointment">Request an appointment</Link></Button></div></section>}</main>;
}
