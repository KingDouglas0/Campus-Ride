"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Star, Users, Search, MapPin } from "lucide-react";
import { Button } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";

export function Hero() {
  const [origin, setOrigin] = useState("");

  return (
    <section className="relative overflow-hidden bg-mesh pt-40 pb-28">
      <div className="container relative grid items-center gap-16 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Star className="h-3.5 w-3.5 fill-brand-600 text-brand-600" />
            Trusted by 12,000+ student travelers
          </div>

          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight text-neutral-900 sm:text-6xl lg:text-7xl">
            Safe, reliable<br />
            <span className="text-gradient">interstate travel</span><br />
            for students
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-neutral-500">
            Book verified rides from your campus to your destination with ease. Scheduled trips,
            secure payments, instant digital tickets.
          </p>

          <div className="mt-8 flex max-w-lg items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-soft">
            <div className="flex flex-1 items-center gap-2 px-3">
              <MapPin className="h-5 w-5 shrink-0 text-neutral-400" />
              <input
                type="text"
                placeholder="Search your campus or destination..."
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full border-0 bg-transparent py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
              />
            </div>
            <Button size="sm" variant="gradient" asChild className="shrink-0">
              <Link href={origin ? `/trips?q=${encodeURIComponent(origin)}` : "/trips"}>
                <Search className="mr-1 h-4 w-4" /> Find Trips
              </Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button size="lg" variant="gradient" asChild>
              <Link href="/register">
                Book a Trip <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#how-it-works">Learn More</a>
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <ShieldCheck className="h-4 w-4 text-success-500" /> Verified Drivers
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <Users className="h-4 w-4 text-brand-600" /> 50+ Campuses Served
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative"
        >
          <div className="relative mx-auto aspect-[4/5] max-w-md rounded-3xl bg-brand-gradient p-1 shadow-elevated">
            <div className="flex h-full w-full flex-col justify-between rounded-[1.4rem] bg-white/10 p-8 backdrop-blur-sm">
              <div className="flex items-center justify-between text-white">
                <span className="text-sm font-medium opacity-80">Upcoming Trip</span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs">Confirmed</span>
              </div>

              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity }} className="space-y-2 text-white">
                <p className="text-3xl font-bold">ABUAD → Lagos</p>
                <p className="text-sm opacity-80">Fri, 12 Sept · 7:00 AM · Seat 14B</p>
              </motion.div>

              <div className="flex items-center justify-between rounded-2xl bg-white/15 p-4 text-white backdrop-blur-md">
                <div>
                  <p className="text-xs opacity-70">Ticket No.</p>
                  <p className="font-mono text-sm">TKT-2026-004821</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-white" />
              </div>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
            className="absolute -left-6 top-10 hidden rounded-2xl bg-white p-4 shadow-card sm:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success-50">
                <ShieldCheck className="h-5 w-5 text-success-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-neutral-900">Driver Verified</p>
                <p className="text-xs text-neutral-500">Rated 4.9/5</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, delay: 2 }}
            className="absolute -right-4 bottom-10 hidden rounded-2xl bg-white p-3 shadow-card sm:block"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-[10px] font-bold text-brand-700">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-xs font-medium text-neutral-600">+8 boarding</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
