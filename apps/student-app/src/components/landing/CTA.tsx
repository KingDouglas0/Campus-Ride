"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@campus-ride/ui";

const perks = ["No registration fees", "Instant digital tickets", "Free cancellation up to 24h before"];

export function CTA() {
  return (
    <section className="py-20">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-brand-gradient px-8 py-16 text-center shadow-elevated sm:px-16"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-2xl" />

          <div className="relative">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to travel home stress-free?</h2>
            <p className="mx-auto mt-4 max-w-md text-brand-50">
              Join thousands of students booking safe, scheduled rides every semester.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2">
              {perks.map((p) => (
                <span key={p} className="inline-flex items-center gap-1.5 text-sm text-brand-50">
                  <CheckCircle className="h-4 w-4" /> {p}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button size="lg" variant="default" className="bg-white text-brand-700 hover:bg-brand-50" asChild>
                <Link href="/register">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
                <Link href="/trips">Browse Routes</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
