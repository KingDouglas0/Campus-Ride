"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  { name: "Chiamaka O.", school: "UNILAG", text: "Booking my trip home for the holidays took less than five minutes. The digital ticket made boarding so smooth. I'll never go back to the WhatsApp group chaos!", rating: 5 },
  { name: "Tunde A.", school: "OAU", text: "I love that I can see my seat number and driver details before the trip. Feels way safer than the unorganized transport we used before Campus Ride.", rating: 5 },
  { name: "Fatima B.", school: "ABUAD", text: "Payment was seamless and I got a reminder the morning of my trip. The emergency contact feature gives my parents peace of mind too.", rating: 5 },
  { name: "Emeka N.", school: "UNN", text: "As a final year student who travels frequently for internships, Campus Ride has been a lifesaver. Reliable schedules and comfortable vehicles every time.", rating: 5 },
  { name: "Deborah A.", school: "Covenant", text: "The seat map feature is brilliant — I can pick exactly where I want to sit. No more fighting for window seats!", rating: 5 },
];

export function Testimonials() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((c) => (c + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  function goTo(index: number) {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  }

  function prev() {
    setDirection(-1);
    setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  }

  function next() {
    setDirection(1);
    setCurrent((c) => (c + 1) % testimonials.length);
  }

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 200 : -200, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -200 : 200, opacity: 0 }),
  };

  return (
    <section className="bg-neutral-50/60 py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Testimonials</span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Loved by students nationwide</h2>
          <p className="mt-4 text-neutral-500">Hear from students who travel with Campus Ride every semester.</p>
        </div>

        <div className="relative mx-auto mt-16 max-w-2xl">
          <div className="relative min-h-[260px] overflow-hidden rounded-2xl bg-white p-10 shadow-card">
            <Quote className="absolute right-6 top-6 h-10 w-10 text-brand-100" />
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <div className="mb-4 flex gap-0.5 text-warning-500">
                  {Array.from({ length: testimonials[current].rating }).map((_, idx) => (
                    <Star key={idx} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                <p className="text-lg leading-relaxed text-neutral-600">&ldquo;{testimonials[current].text}&rdquo;</p>
                <div className="mt-8 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-lg font-bold text-white">
                    {testimonials[current].name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900">{testimonials[current].name}</p>
                    <p className="text-sm text-neutral-500">{testimonials[current].school}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button onClick={prev} className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:border-brand-300 hover:text-brand-600">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-6 bg-brand-600" : "w-2 bg-neutral-300"}`}
                />
              ))}
            </div>
            <button onClick={next} className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:border-brand-300 hover:text-brand-600">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
