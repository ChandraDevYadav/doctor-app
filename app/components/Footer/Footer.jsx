import { ChevronsRight, Home, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-border/50 bg-background/70 px-4 pt-16 backdrop-blur-xl sm:px-6 md:pt-20">
      {/* Decorative background */}
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl translate-y-1/2 translate-x-1/2" />

      <div className="container relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">S</div>
            <span className="text-2xl font-bold tracking-tight">Swasthya</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Leading the way in medical excellence with a patient-centered approach. Your health is our priority.
          </p>
          <ul className="space-y-4">
            <li className="flex gap-3 text-sm group">
              <Home className="w-5 h-5 text-primary" />
              <span className="group-hover:text-primary transition-colors">Bhattachowk-1, Biratnagar, Nepal</span>
            </li>
            <li className="flex gap-3 text-sm group">
              <Phone className="w-5 h-5 text-primary" />
              <span className="group-hover:text-primary transition-colors">+977-9805912060</span>
            </li>
            <li className="flex gap-3 text-sm group">
              <Mail className="w-5 h-5 text-primary" />
              <span className="group-hover:text-primary transition-colors">info@swasthya.com</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-6">Care team</h3>
          <ul className="space-y-4">
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/pages/doctor"><ChevronsRight className="w-4 h-4 text-primary/50" />Find a doctor</Link></li>
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/#appointment"><ChevronsRight className="w-4 h-4 text-primary/50" />Request an appointment</Link></li>
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/doctor/register"><ChevronsRight className="w-4 h-4 text-primary/50" />Doctor applications</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-6">Patient resources</h3>
          <ul className="space-y-4">
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/register"><ChevronsRight className="w-4 h-4 text-primary/50" />Create a patient account</Link></li>
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/profile"><ChevronsRight className="w-4 h-4 text-primary/50" />Patient dashboard</Link></li>
            <li><Link className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm" href="/privacy"><ChevronsRight className="w-4 h-4 text-primary/50" />Privacy notice</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-6">Working Hours</h3>
          <div className="glass-card space-y-4 rounded-3xl p-6">
            {[
              { day: "Mon - Fri", time: "8:00 AM - 9:00 PM" },
              { day: "Saturday", time: "9:00 AM - 6:00 PM" },
              { day: "Sunday", time: "Closed" },
            ].map((hour, index) => (
              <div key={index} className="flex justify-between items-center text-sm border-b last:border-0 pb-3 last:pb-0">
                <span className="font-medium">{hour.day}</span>
                <span className="text-primary font-bold">{hour.time}</span>
              </div>
            ))}
            <Button asChild className="w-full mt-4 rounded-xl shadow-lg shadow-primary/10"><Link href="/pages/contact">Contact the clinic</Link></Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-border/60 py-7 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Swasthya. Crafted with care for better health.
        </p>
        <div className="flex gap-6">
          {[{ label: "Privacy", href: "/privacy" }, { label: "Doctors", href: "/pages/doctor" }, { label: "Health guide", href: "/assistant" }, { label: "Contact", href: "/pages/contact" }].map(({ label, href }) => (
            <Link key={label} href={href} className="text-xs text-muted-foreground transition-colors underline-offset-4 hover:text-primary hover:underline">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
