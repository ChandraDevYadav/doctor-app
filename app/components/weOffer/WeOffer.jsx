"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles, Stethoscope, Heart, Shield, Activity, Baby, Bone, Sparkle, Brain, Eye, Smile, Ear, Clock3 } from "lucide-react";
import { getSpecializations } from "../../services/contentService";

const departmentIcons = {
  "Family Medicine": Heart,
  "Cardiology": Activity,
  "Pediatrics": Baby,
  "Orthopedics": Bone,
  "Dermatology": Sparkle,
  "Neurology": Brain,
  "Gynecology": Shield,
  "Ophthalmology": Eye,
  "Psychiatry": Smile,
  "Ear, Nose & Throat": Ear,
};

const specialtyDescriptions = {
  "Family Medicine": "Personalized care for everyday health, prevention, and the whole family.",
  Cardiology: "Expert support for heart health, screening, and ongoing cardiovascular care.",
  Pediatrics: "Gentle, attentive care for children through every stage of growing up.",
  Orthopedics: "Get moving with care for bones, joints, muscles, and mobility.",
  Dermatology: "Thoughtful care for your skin, hair, and nail health.",
  Neurology: "Specialist care for the brain, nerves, and nervous system.",
  Gynecology: "Support for women’s health, wellness, and every life stage.",
  Ophthalmology: "Protect your vision with comprehensive eye care and expertise.",
  Psychiatry: "Compassionate mental health support tailored to your needs.",
  "Ear, Nose & Throat": "Care for hearing, breathing, voice, and sinus concerns.",
};

const specialtyColors = [
  "from-sky-500/15 via-cyan-400/10 to-transparent",
  "from-rose-500/15 via-orange-400/10 to-transparent",
  "from-violet-500/15 via-fuchsia-400/10 to-transparent",
  "from-emerald-500/15 via-teal-400/10 to-transparent",
];

export default function WeOffer() {
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSpecializations()
      .then((data) => setSpecializations(data || []))
      .catch(() => setSpecializations([]))
      .finally(() => setLoading(false));
  }, []);

  return <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
    <div className="pointer-events-none absolute -left-36 top-1/3 h-80 w-80 rounded-full bg-accent/10 blur-[100px]" />
    <div className="container relative mx-auto max-w-7xl">
      <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} transition={{ duration: .55 }} className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
        <p className="section-kicker"><Sparkles className="h-3.5 w-3.5" /> Thoughtful care, close to home</p>
        <h2 className="section-heading mt-5">A better way to find <span className="text-gradient">the right care</span></h2>
        <p className="section-copy mx-auto mt-4 max-w-2xl">Explore trusted specialties and connect with a care team that makes every next step feel clear.</p>
      </motion.div>

      {loading ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-72 animate-pulse rounded-[2rem] border border-border/50 bg-card/60 shadow-xl" />)}</div> : specializations.length ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {specializations.map((item, index) => {
          const title = typeof item === "string" ? item : item?.title || item?.name || item?.specialization || "Specialist care";
          const description = typeof item === "object" && item?.description
            ? item.description
            : specialtyDescriptions[title] || `Connect with experienced ${title.toLowerCase()} specialists for thoughtful, personalized care.`;
          const IconComponent = departmentIcons[title] || Stethoscope;
          return (
            <motion.article 
              key={typeof item === "object" ? item?._id || title : title} 
              initial={{ opacity: 0, y: 22 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true, amount: .2 }} 
              transition={{ duration: .45, delay: index * .06 }} 
              whileHover={{ y: -8, scale: 1.02 }} 
              className="surface-card group relative flex min-h-[286px] flex-col justify-between overflow-hidden border-border/60 p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/15 sm:p-7"
            >
              <div className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-br ${specialtyColors[index % specialtyColors.length]} opacity-90 transition-opacity group-hover:opacity-100`} />
              <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full border border-primary/10 transition-transform duration-500 group-hover:scale-125" />
              
              <div className="relative z-10">
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-primary shadow-lg shadow-primary/10 backdrop-blur transition-all duration-300 group-hover:rotate-3 group-hover:scale-110 group-hover:bg-primary group-hover:text-white dark:border-white/10 dark:bg-slate-900/70">
                    <IconComponent className="h-7 w-7 transition-transform duration-300" />
                  </div>
                  <span className="rounded-full border border-emerald-500/15 bg-emerald-500/[.08] px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />Available</span>
                </div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-primary/75">Specialty care</p>
                <h3 className="text-xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary">{title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </div>

              <div className="relative z-10 mt-5 flex items-center justify-between border-t border-border/50 pt-4">
                <Link href={`/pages/doctor?specialization=${encodeURIComponent(title)}`} className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-all group-hover:gap-3">
                  Meet the specialists <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"><Clock3 className="h-3.5 w-3.5" />Easy booking</span>
              </div>
            </motion.article>
          );
        })}
      </div> : <div className="surface-card mx-auto max-w-2xl p-8 text-center"><h3 className="text-lg font-bold">Specialties are being updated</h3><p className="mt-2 text-sm text-muted-foreground">Browse the care team to find available clinicians.</p><Link href="/pages/doctor" className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">Explore doctors <ArrowUpRight className="h-4 w-4" /></Link></div>}
    </div>
  </section>;
}

