"use client";

import { Mail, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function SocialNav() {
  return <div className="hidden border-b border-white/10 bg-primary py-2 text-primary-foreground lg:block">
    <div className="container mx-auto flex items-center justify-between px-6">
      <motion.p initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-xs font-medium">
        <MapPin className="h-4 w-4 text-white/70" /> Bhattachowk-1, Biratnagar, Nepal
      </motion.p>
      <a href="mailto:info@swasthya.com" className="flex items-center gap-2 text-xs font-medium text-white/80 transition hover:text-white">
        <Mail className="h-4 w-4" /> info@swasthya.com
      </a>
    </div>
  </div>;
}