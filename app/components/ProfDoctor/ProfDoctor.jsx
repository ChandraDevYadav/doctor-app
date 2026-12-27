"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, Award, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { API_BASE_URL } from "../../config/api";

const ProfDoctor = () => {
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/patients/doctors`);
        const data = await response.json();
        if (data.status === "success") {
          setDoctorsList(data.data.doctors);
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  if (loading) return (
    <div className="py-24 container mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-[400px] rounded-[2rem] bg-muted animate-pulse" />
      ))}
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
      {/* Decorative background blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="container relative z-10 mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center sm:mb-14">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="section-kicker"
          >
            <Sparkles className="h-3.5 w-3.5" /> Meet your care team
          </motion.p>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="section-heading"
          >
            The right people, <span className="text-gradient">right here</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="section-copy"
          >
            Browse approved clinicians by specialty and choose a time that works for you.
          </motion.p>
        </div>

        {doctorsList.length === 0 && <p className="mx-auto max-w-xl rounded-2xl border border-border/60 bg-card/60 p-6 text-center text-muted-foreground">Approved doctor profiles will appear here.</p>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctorsList.map((doctor, index) => (
            <motion.div
              key={doctor._id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="surface-card group relative overflow-hidden"
            >
              {/* Image Container */}
              <div className="aspect-[4/5] relative overflow-hidden">
                <Image
                  src={
                    doctor.userId.profileImage 
                      ? (doctor.userId.profileImage.startsWith('/') || doctor.userId.profileImage.startsWith('http') || doctor.userId.profileImage.startsWith('data:')
                          ? doctor.userId.profileImage 
                          : `/${doctor.userId.profileImage}`)
                      : "/hp2.jpg"
                  }
                  alt={doctor.userId.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                {/* Quick Info Badge */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end text-white">
                  <div>
                    <h3 className="text-xl font-bold">{doctor.userId.name}</h3>
                    <p className="text-sm text-white/80">{doctor.specialization}</p>
                  </div>
                  <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-lg">Approved</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Award className="w-4 h-4 text-primary" />
                  <span>{doctor.experience}+ Years Experience</span>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <p className="text-lg font-bold text-primary">
                    NPR {doctor.fees || 0} <span className="text-xs font-normal text-muted-foreground">/ visit</span>
                  </p>
                </div>

                <Button 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-booking-modal'))}
                  className="shine-button w-full rounded-xl bg-gradient-to-r from-primary to-blue-500 text-white"
                >
                  Request a visit <ArrowUpRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="flex justify-center mt-16"
        >
          <Button asChild className="shine-button bg-gradient-to-r from-primary to-blue-500 text-white px-8 py-6 rounded-full text-base font-bold gap-2 group">
            <Link href="/pages/doctor">Explore all doctors <ArrowUpRight className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default ProfDoctor;
