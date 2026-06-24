"use client";
import { motion } from "framer-motion";
import { Search, Armchair, CreditCard, BadgeCheck } from "lucide-react";

const steps = [
  { icon: Search, title: "Find a Trip", desc: "Search by campus, destination, and travel date to see available trips." },
  { icon: Armchair, title: "Reserve a Seat", desc: "Pick your preferred seat from a live interactive seat map." },
  { icon: CreditCard, title: "Make Payment", desc: "Pay securely online via card, bank transfer, or USSD." },
  { icon: BadgeCheck, title: "Travel Safely", desc: "Get your digital ticket and travel with confidence." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-neutral-50/60 py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">How It Works</span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Booking in four simple steps</h2>
          <p className="mt-4 text-neutral-500">Get from campus to your destination in just a few clicks.</p>
        </div>

        <div className="relative mt-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[4.5rem] right-[4.5rem] top-8 hidden h-0.5 bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 lg:block" />
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow transition-transform duration-300 hover:scale-110">
                <s.icon className="h-7 w-7" />
              </div>
              <div className="relative z-10 mt-5 rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold tracking-widest text-brand-600">
                STEP {i + 1}
              </div>
              <h3 className="mt-3 text-lg font-semibold text-neutral-900">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-neutral-500">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
