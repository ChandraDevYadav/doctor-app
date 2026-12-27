"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "@/components/ModeToggle";
import { useState, useEffect } from "react";

const Navbar = ({ isScrolled, onBookClick }) => {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/v1/auth/me")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setUser(data?.data?.user || null))
      .catch(() => setUser(null));
  }, []);

  const handleLogout = () => {
    fetch("/api/v1/auth/logout", { method: "POST" }).finally(() => {
      window.location.href = "/login";
    });
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Departments", href: "/departments" },
    { name: "Doctors", href: "/pages/doctor" },
    { name: "Health guide", href: "/assistant" },
    { name: "Services", href: "/service" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/pages/contact" },
  ];

  return (
    <motion.div
      className={`sticky top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? "glass-nav py-2"
          : "border-b border-transparent bg-background/60 py-4 backdrop-blur-lg"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: 15 }}
            className="relative w-10 h-10 overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-blue-500 to-accent flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg shadow-primary/25 ring-1 ring-white/50"
          >
            S
          </motion.div>
          <span className="text-2xl font-bold tracking-tight hidden lg:block group-hover:text-primary transition-colors">
            Swasthya
          </span>
        </Link>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 rounded-full border border-border/50 bg-background/45 p-1 backdrop-blur-lg">
          {navLinks.map((link) => (
            <Button key={link.name} variant="ghost" asChild className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/10 hover:text-primary ${pathname === link.href ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground"}`}>
              <Link href={link.href}>{link.name}</Link>
            </Button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 md:gap-2">
            <ModeToggle />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Open account menu" className="rounded-full overflow-hidden border-2 border-primary/15 shadow-sm transition-all hover:scale-105 hover:border-primary/50">
                    {user.profileImage ? (
                      <Image src={user.profileImage} alt={user.name} width={32} height={32} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={user.role === "admin" ? "/admin" : user.role === "doctor" ? "/doctor" : "/profile"} className="cursor-pointer">{user.role === "doctor" ? "Doctor workspace" : user.role === "admin" ? "Clinic dashboard" : "Patient dashboard"}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                  <Button variant="outline" className="hidden sm:flex rounded-full border-primary/20 bg-background/65 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5">
                  Sign in
                </Button>
              </Link>
            )}

            <Button 
              variant="default" 
              onClick={onBookClick}
              className="shine-button hidden lg:flex rounded-full px-5"
            >
              Book <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-background/70 text-foreground shadow-sm backdrop-blur md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && <motion.nav
          aria-label="Mobile navigation"
          initial={{ opacity: 0, y: -8, scale: .985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: .985 }}
          transition={{ duration: .18 }}
          className="absolute left-3 right-3 top-full mt-2 rounded-3xl border border-white/60 bg-background/95 p-3 shadow-2xl shadow-slate-950/15 backdrop-blur-2xl md:hidden dark:border-white/10"
        >
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => <Link
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${pathname === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
            >{link.name}</Link>)}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
            <Button variant="outline" asChild className="rounded-xl"><Link href={user ? (user.role === "patient" ? "/profile" : user.role === "doctor" ? "/doctor" : "/admin") : "/login"} onClick={() => setMenuOpen(false)}>{user ? "My workspace" : "Sign in"}</Link></Button>
            <Button onClick={() => { setMenuOpen(false); onBookClick?.(); }} className="shine-button rounded-xl">Book a visit</Button>
          </div>
        </motion.nav>}
      </AnimatePresence>
    </motion.div>
  );
};

export default Navbar;
