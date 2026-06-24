"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, MapPin } from "lucide-react";
import { Button } from "@campus-ride/ui";

const links = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#routes", label: "Routes" },
  { href: "#features", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/80 shadow-soft backdrop-blur-lg" : "bg-transparent"
      }`}
    >
      <div className="absolute bottom-0 left-0 h-0.5 bg-brand-gradient transition-all duration-150" style={{ width: `${scrollProgress}%` }} />

      <nav className="container flex h-18 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-neutral-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient text-white shadow-glow">
            <MapPin className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">Campus Ride</span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-neutral-600 transition-colors hover:text-brand-700">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Button variant="ghost" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button variant="gradient" asChild>
            <Link href="/register">Sign Up</Link>
          </Button>
        </div>

        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-neutral-700 lg:hidden" aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-neutral-100 bg-white lg:hidden"
          >
            <div className="container flex flex-col gap-4 py-6">
              {links.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-base font-medium text-neutral-700">
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-3">
                <Button variant="outline" asChild><Link href="/login">Login</Link></Button>
                <Button variant="gradient" asChild><Link href="/register">Sign Up</Link></Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
