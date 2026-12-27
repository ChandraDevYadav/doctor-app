"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Baby, Bone, Brain, Check, Ear, Eye, Heart, HeartPulse, Loader2, ScanFace, Smile, Sparkles, Stethoscope } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { getDepartments } from "../../services/contentService";

const departmentIconStyles = [
  { matches: ["orthop", "bone", "joint"], Icon: Bone, color: "text-amber-600", background: "bg-amber-500/10" },
  { matches: ["dermat", "skin"], Icon: ScanFace, color: "text-rose-600", background: "bg-rose-500/10" },
  { matches: ["neurol", "brain"], Icon: Brain, color: "text-violet-600", background: "bg-violet-500/10" },
  { matches: ["gyne", "women"], Icon: Heart, color: "text-pink-600", background: "bg-pink-500/10" },
  { matches: ["ophthalm", "eye"], Icon: Eye, color: "text-cyan-600", background: "bg-cyan-500/10" },
  { matches: ["psychi", "mental", "wellness"], Icon: Smile, color: "text-indigo-600", background: "bg-indigo-500/10" },
  { matches: ["ear", "throat", "ent"], Icon: Ear, color: "text-orange-600", background: "bg-orange-500/10" },
  { matches: ["pediatr", "child"], Icon: Baby, color: "text-sky-600", background: "bg-sky-500/10" },
  { matches: ["cardio", "heart"], Icon: HeartPulse, color: "text-red-600", background: "bg-red-500/10" },
  { matches: ["family", "primary care"], Icon: Stethoscope, color: "text-emerald-600", background: "bg-emerald-500/10" },
];

function getDepartmentIcon(department) {
  const searchable = `${department.title || ""} ${department.value || ""} ${department.slug || ""}`.toLowerCase();
  return departmentIconStyles.find(({ matches }) => matches.some((match) => searchable.includes(match))) || {
    Icon: Stethoscope,
    color: "text-primary",
    background: "bg-primary/10",
  };
}

export default function OurDepartment() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDepartments()
      .then((data) => setDepartments(data || []))
      .catch(() => setDepartments([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <section className="mesh-panel flex min-h-[420px] flex-col items-center justify-center px-4 py-20"><Loader2 className="mb-4 h-9 w-9 animate-spin text-primary" /><p className="font-medium text-muted-foreground">Loading departments…</p></section>;
  if (!departments.length) return <section className="px-4 py-20 text-center"><h2 className="section-heading">Departments</h2><p className="mt-3 text-muted-foreground">Clinic departments will appear here when they are published.</p></section>;

  return <section className="mesh-panel relative overflow-hidden px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
    <div className="container relative mx-auto max-w-7xl">
      <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} className="mx-auto mb-11 max-w-3xl text-center">
        <p className="section-kicker"><Sparkles className="h-3.5 w-3.5" /> Care for every chapter</p>
        <h2 className="section-heading mt-5">Specialized care, <span className="text-gradient">built around you</span></h2>
        <p className="section-copy mt-4">Meet the people and services behind a more connected clinic experience.</p>
      </motion.div>

      <Tabs defaultValue={departments[0]?.value || departments[0]?._id} className="w-full">
        <TabsList className="mx-auto mb-7 flex h-auto w-full max-w-fit flex-wrap justify-center gap-2 rounded-3xl border border-border/50 bg-background/50 p-2 shadow-sm backdrop-blur-xl">
          {departments.map((department) => {
            const { Icon, color, background } = getDepartmentIcon(department);
            return <TabsTrigger key={department._id || department.value} value={department.value || department._id} className="flex h-auto min-h-12 gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-all data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg data-[state=active]:shadow-primary/10">
            <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${background}`}><Icon aria-hidden="true" className={`h-[18px] w-[18px] ${color}`} /></span>
            <span>{department.title}</span>
          </TabsTrigger>;
          })}
        </TabsList>

        {departments.map((department) => <TabsContent key={department._id || department.value} value={department.value || department._id}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }} className="surface-card grid overflow-hidden md:grid-cols-[.95fr_1.05fr]">
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.14em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Department</span>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{department.title}</h3>
              <p className="mt-4 leading-7 text-muted-foreground">{department.description}</p>
              {department.features?.length > 0 && <ul className="my-6 grid gap-3 sm:grid-cols-2">{department.features.map((feature) => <li key={feature} className="flex items-center gap-2.5 text-sm font-medium text-foreground/80"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10"><Check className="h-3.5 w-3.5 text-primary" /></span>{feature}</li>)}</ul>}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="shine-button rounded-xl px-5 text-white"><Link href="/pages/doctor">Meet a clinician <ArrowUpRight className="ml-1 h-4 w-4" /></Link></Button>
                <Button variant="outline" asChild className="rounded-xl border-primary/25 bg-background/70 text-primary hover:bg-primary/5"><Link href={`/departments/${department._id || department.value}`}>Department details</Link></Button>
              </div>
            </div>
            <div className="p-3 sm:p-4">
              <div className="image-shine relative min-h-[280px] overflow-hidden rounded-[1.4rem] bg-primary/5 shadow-xl shadow-slate-900/10 sm:min-h-[390px]">
                <Image src={department.image || "/07.jpg"} alt={department.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent" />
              </div>
            </div>
          </motion.div>
        </TabsContent>)}
      </Tabs>
    </div>
  </section>;
}
