"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Ticket, Lock } from "lucide-react";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-gradient p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

        <Link href="/" className="relative z-10 flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
            <MapPin className="h-5 w-5" />
          </span>
          Campus Ride
        </Link>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">Travel home safely, every semester.</h2>
          <p className="mt-4 text-brand-50">
            Join thousands of students who trust Campus Ride for scheduled, secure interstate travel.
          </p>
          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-3 text-sm"><ShieldCheck className="h-4 w-4" /> Verified drivers on every trip</div>
            <div className="flex items-center gap-3 text-sm"><Lock className="h-4 w-4" /> Encrypted, secure payments</div>
            <div className="flex items-center gap-3 text-sm"><Ticket className="h-4 w-4" /> Instant digital tickets</div>
          </div>
        </motion.div>

        <p className="relative z-10 text-xs text-brand-100">© {new Date().getFullYear()} Campus Ride. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <Link href="/" className="mb-10 flex items-center gap-2 font-semibold text-neutral-900 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><MapPin className="h-4 w-4" /></span>
            Campus Ride
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">{title}</h1>
          <p className="mt-2 text-sm text-neutral-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
