"use client";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Ticket, GraduationCap, CalendarClock, LifeBuoy, Bus, Smartphone } from "lucide-react";

const features = [
  { icon: ShieldCheck, title: "Verified Drivers", desc: "Every driver is vetted with license checks and vehicle inspections before they can operate." },
  { icon: Lock, title: "Secure Payments", desc: "Protected online payments via Paystack. Your money is safe until the trip is completed." },
  { icon: Ticket, title: "Digital Tickets", desc: "Instant QR-coded tickets upon booking. No printing needed — just show your phone at boarding." },
  { icon: GraduationCap, title: "Campus Focused", desc: "Built specifically for Nigerian university students. Routes connect major campuses to cities." },
  { icon: CalendarClock, title: "Reliable Scheduling", desc: "Book trips ahead of time with fixed schedules. No more waiting at motor parks." },
  { icon: LifeBuoy, title: "24/7 Student Safety", desc: "Emergency contact sharing, live trip tracking, and dedicated support for every ride." },
  { icon: Bus, title: "Comfortable Fleet", desc: "Well-maintained Sienna, Hiace, and Coaster buses with AC and spacious seating." },
  { icon: Smartphone, title: "Multi-Platform", desc: "Book from your phone, manage on web. Driver and admin apps keep everyone connected." },
];

export function Features() {
  return (
    <section className="py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Why Campus Ride</span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
            Everything you need for a safe trip home
          </h2>
          <p className="mt-4 text-neutral-500">From booking to boarding, we handle every step so you can travel with confidence.</p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group relative rounded-2xl border border-neutral-100 bg-white p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-elevated"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-all duration-300 group-hover:scale-110 group-hover:bg-brand-gradient group-hover:text-white group-hover:shadow-glow">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
