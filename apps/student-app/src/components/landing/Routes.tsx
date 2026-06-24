"use client";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Clock } from "lucide-react";
import { formatNaira } from "@campus-ride/utils";
import Link from "next/link";

const routes = [
  { from: "UNILAG", to: "Abuja", price: 18000, duration: "9h" },
  { from: "UI", to: "Benin City", price: 9500, duration: "4h 30m" },
  { from: "OAU", to: "Port Harcourt", price: 16000, duration: "8h" },
  { from: "Covenant", to: "Ibadan", price: 5500, duration: "2h" },
  { from: "FUTA", to: "Enugu", price: 13000, duration: "6h" },
  { from: "ABUAD", to: "Lagos", price: 8500, duration: "4h" },
  { from: "UNIBEN", to: "Warri", price: 7000, duration: "3h" },
  { from: "Babcock", to: "Port Harcourt", price: 14000, duration: "7h" },
  { from: "LASU", to: "Ibadan", price: 4500, duration: "1h 45m" },
];

export function Routes() {
  return (
    <section id="routes" className="py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Popular Routes</span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Where students travel most</h2>
          <p className="mt-4 text-neutral-500">The most popular interstate corridors for Nigerian students this semester.</p>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((r, i) => (
            <motion.div
              key={r.from + r.to}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="group relative cursor-pointer rounded-2xl border border-neutral-100 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                  <Clock className="h-3.5 w-3.5" /> {r.duration}
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition-colors group-hover:bg-brand-gradient group-hover:text-white">
                  {formatNaira(r.price)}
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {r.from.charAt(0)}
                  </div>
                  <p className="text-sm font-bold text-neutral-900">{r.from}</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="h-px w-16 bg-gradient-to-r from-brand-200 via-brand-500 to-brand-200 transition-all group-hover:w-20" />
                  <ArrowRight className="-mt-2 h-4 w-4 text-brand-400 transition-transform group-hover:translate-x-1" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-warning-50 text-xs font-bold text-warning-600">
                    {r.to.charAt(0)}
                  </div>
                  <p className="text-sm font-bold text-neutral-900">{r.to}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/trips"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 shadow-soft transition-all hover:border-brand-300 hover:text-brand-600 hover:shadow-card"
          >
            View All Routes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
