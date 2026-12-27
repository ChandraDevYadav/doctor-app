"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { getStats } from "../../services/contentService";
import { motion } from "framer-motion";

const CounterSec = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    experience: 0,
    diagnosis: 0,
  });

  const [patientCount, setPatientCount] = useState(0);
  const [doctorCount, setDoctorCount] = useState(0);
  const [experienceCount, setExperienceCount] = useState(0);
  const [diagnosisCount, setDiagnosisCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getStats();
      if (data) {
        setStats({
          patients: data.patients ?? 0,
          doctors: data.doctors ?? 0,
          experience: data.experience ?? 0,
          diagnosis: data.diagnosis ?? 0,
        });
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    if (!stats) return;

    const animateCount = (targetValue, setter, duration = 2500) => {
      if (!targetValue) {
        setter(0);
        return () => {};
      }
      let start = 0;
      const incrementTime = Math.max(10, Math.ceil(duration / targetValue));
      const step = Math.ceil(targetValue / (duration / incrementTime));

      const timer = setInterval(() => {
        start += step;
        if (start >= targetValue) {
          setter(targetValue);
          clearInterval(timer);
        } else {
          setter(start);
        }
      }, incrementTime);

      return () => clearInterval(timer);
    };

    const cleanupPatients = animateCount(stats.patients, setPatientCount, 3000);
    const cleanupDoctors = animateCount(stats.doctors, setDoctorCount, 2500);
    const cleanupExp = animateCount(stats.experience, setExperienceCount, 2000);
    const cleanupDiag = animateCount(stats.diagnosis, setDiagnosisCount, 3000);

    return () => {
      cleanupPatients();
      cleanupDoctors();
      cleanupExp();
      cleanupDiag();
    };
  }, [stats]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-primary px-4 py-12 text-white sm:px-6 md:py-16">
      <div className="pointer-events-none absolute -right-32 -top-48 h-[34rem] w-[34rem] rounded-full border border-white/10 bg-cyan-300/10 blur-3xl" />
      <div className="container relative mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-200">Care you can count on</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Our clinic, at a glance</h2></div>
          <p className="max-w-md text-sm leading-6 text-white/65">A growing team focused on making every visit feel personal, clear, and connected.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            { label: "Patients every day", value: patientCount, icon: "/c1.png" },
            { label: "Doctors available", value: doctorCount, icon: "/c2.png" },
            { label: "Years of experience", value: experienceCount, icon: "/c3.png" },
            { label: "Completed visits", value: diagnosisCount, icon: "/c4.png" },
          ].map((item, index) => <motion.div key={item.label} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: .4, delay: index * .07 }} className="stat-panel flex min-h-36 flex-col justify-between sm:min-h-40">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10"><Image src={item.icon} alt="" width={28} height={28} className="object-contain" /></span><span className="h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(165,243,252,.8)]" /></div>
            <div><p className="text-3xl font-extrabold tracking-tight sm:text-4xl">{item.value}<span className="text-cyan-200">+</span></p><p className="mt-1 text-xs font-medium text-white/65 sm:text-sm">{item.label}</p></div>
          </motion.div>)}
        </div>
      </div>
    </section>
  );
};

export default CounterSec;
