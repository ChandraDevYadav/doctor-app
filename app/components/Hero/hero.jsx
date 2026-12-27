"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, BadgeCheck, ChevronsRight, HeartPulse, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function Hero() {
  return (
    <section className="mesh-panel relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden py-14 sm:py-20 lg:py-24">
      {/* Background Decorative Elements */}
      <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
        <div className="hero-glow absolute top-0 -left-4 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
        <div className="hero-glow absolute top-0 -right-4 w-72 h-72 bg-accent/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
        <div className="hero-glow absolute -bottom-8 left-20 w-72 h-72 bg-purple-300/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>

      <div className="container relative z-10 mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Main content */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-7 text-center lg:text-left"
          >
            <div className="section-kicker">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Care that makes room for you
            </div>
            
            <h1 className="text-balance text-5xl font-extrabold leading-[1.02] tracking-[-.055em] sm:text-6xl lg:text-7xl xl:text-[5.2rem]">
              <span className="text-gradient relative">Healthcare</span> that fits around your life
            </h1>
            
            <p className="mx-auto max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl lg:mx-0">
              Find trusted clinic care, request an appointment, and keep your visit details together in one simple place.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button 
                onClick={() => window.dispatchEvent(new CustomEvent('open-booking-modal'))}
                className="shine-button rounded-full text-white font-bold px-8 py-7 text-lg bg-gradient-to-r from-primary to-blue-500 gap-2"
              >
                Book an appointment <ArrowUpRight className="w-5 h-5" />
              </Button>
              <Button variant="outline" asChild className="group rounded-full border-border/70 bg-background/50 px-8 py-7 text-base backdrop-blur-lg transition-all hover:bg-accent/5">
                <Link href="/about">
                  About the clinic <ChevronsRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/50 pt-5 text-left text-sm font-medium text-muted-foreground sm:grid-cols-3 lg:max-w-2xl">
              {["Doctor-led consultations", "Simple appointment requests", "Private patient records"].map((item) => <span key={item} className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary"><HeartPulse className="h-3 w-3" /></span>{item}</span>)}
            </div>
          </motion.div>

          {/* Image/Carousel Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative lg:ml-8"
          >
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-primary/30 via-accent/15 to-violet-400/25 blur-2xl" />
            <div className="relative z-10 rounded-[2.5rem] border border-white/75 bg-white/45 p-3 shadow-[0_35px_100px_-35px_rgba(15,23,42,.34)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/45 sm:p-4">
              <Carousel className="w-full overflow-hidden rounded-[2rem]">
                <CarouselContent>
                  <CarouselItem>
                    <div className="image-shine relative aspect-[4/5] overflow-hidden rounded-[1.7rem] shadow-lg animate-soft-float">
                      <Image
                        src="/hp.jpg"
                        alt="Expert Doctor"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </CarouselItem>
                  <CarouselItem>
                    <div className="image-shine relative aspect-[4/5] overflow-hidden rounded-[1.7rem] shadow-lg animate-soft-float">
                      <Image
                        src="/hp1.jpg"
                        alt="Modern Clinic"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </CarouselItem>
                </CarouselContent>
                <div className="hidden sm:block">
                  <CarouselPrevious className="left-4 bg-white/20 backdrop-blur-md border-white/40 hover:bg-white/40" />
                  <CarouselNext className="right-4 bg-white/20 backdrop-blur-md border-white/40 hover:bg-white/40" />
                </div>
              </Carousel>
            </div>
            <motion.div animate={{ x: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute -right-3 top-8 z-20 hidden items-center gap-2 rounded-full border border-white/50 bg-background/75 px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur-xl sm:flex md:-right-8">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><Sparkles className="h-3.5 w-3.5" /></span> A little more peace of mind
            </motion.div>
            
            {/* Floating Info Card */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="surface-card absolute -bottom-6 -left-6 z-20 flex items-center gap-3 p-4 hidden md:flex"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold">Care, all in one place</p>
                <p className="text-xs text-muted-foreground">Doctors · Visits · Records</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
