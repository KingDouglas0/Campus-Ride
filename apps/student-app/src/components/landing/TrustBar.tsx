"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ShieldCheck, Lock, Users, Route } from "lucide-react";

function AnimatedCounter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1500;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, end]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const items = [
  { icon: ShieldCheck, label: "Verified Drivers", value: 500, suffix: "+" },
  { icon: Lock, label: "Secure Payments", value: 50000, suffix: "+" },
  { icon: Users, label: "Student Travelers", value: 12000, suffix: "+" },
  { icon: Route, label: "Reliable Routes", value: 50, suffix: "+" },
];

export function TrustBar() {
  return (
    <section className="border-y border-neutral-100 bg-neutral-50/60 py-12">
      <div className="container grid grid-cols-2 gap-8 sm:grid-cols-4">
        {items.map((it, i) => (
          <motion.div
            key={it.label}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="flex flex-col items-center gap-2 text-center"
          >
            <it.icon className="h-6 w-6 text-brand-600" />
            <span className="text-2xl font-bold text-neutral-900">
              <AnimatedCounter end={it.value} suffix={it.suffix} />
            </span>
            <span className="text-sm font-medium text-neutral-500">{it.label}</span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
