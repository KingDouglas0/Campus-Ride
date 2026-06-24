"use client";

import Link from "next/link";
import { MapPin, Twitter, Instagram, Facebook, Mail, ArrowUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@campus-ride/ui";

export function Footer() {
  const [email, setEmail] = useState("");

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer id="contact" className="relative border-t border-neutral-100 bg-neutral-50/60 py-16">
      <button
        onClick={scrollToTop}
        className="absolute -top-5 left-1/2 -translate-x-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow transition-transform hover:scale-110"
        aria-label="Back to top"
      >
        <ArrowUp className="h-5 w-5" />
      </button>

      <div className="container grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 font-semibold text-neutral-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white">
              <MapPin className="h-4 w-4" />
            </span>
            Campus Ride
          </Link>
          <p className="mt-4 text-sm text-neutral-500">
            Scheduled interstate travel built for university students across Nigeria.
          </p>
          <div className="mt-5 flex gap-3">
            {[Twitter, Instagram, Facebook].map((Icon, i) => (
              <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-neutral-500 shadow-soft transition-all hover:bg-brand-gradient hover:text-white hover:shadow-glow">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-neutral-900">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
            <li><a href="#how-it-works" className="transition-colors hover:text-brand-600">How It Works</a></li>
            <li><a href="#routes" className="transition-colors hover:text-brand-600">Routes</a></li>
            <li><Link href="/register" className="transition-colors hover:text-brand-600">Sign Up</Link></li>
            <li><Link href="/login" className="transition-colors hover:text-brand-600">Login</Link></li>
            <li><a href={`${process.env.NEXT_PUBLIC_DRIVER_APP_URL ?? "https://driver.campusride.com"}/register`} className="transition-colors hover:text-brand-600">Drive with Campus Ride</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-neutral-900">Legal</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
            <li><a href="#" className="transition-colors hover:text-brand-600">Terms of Service</a></li>
            <li><a href="#" className="transition-colors hover:text-brand-600">Privacy Policy</a></li>
            <li><a href="#" className="transition-colors hover:text-brand-600">Refund Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-neutral-900">Stay Updated</h4>
          <p className="mt-2 text-sm text-neutral-500">Get notified about new routes and travel tips.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); setEmail(""); }}
            className="mt-4 flex gap-2"
          >
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-brand-400"
            />
            <Button type="submit" size="sm" variant="gradient" className="shrink-0">
              <Mail className="h-4 w-4" />
            </Button>
          </form>
          <ul className="mt-6 space-y-2 text-sm text-neutral-500">
            <li>support@campusride.ng</li>
            <li>+234 800 000 0000</li>
            <li>Lagos, Nigeria</li>
          </ul>
        </div>
      </div>

      <div className="container mt-12 border-t border-neutral-200 pt-6 text-center text-xs text-neutral-400">
        &copy; {new Date().getFullYear()} Campus Ride. All rights reserved.
      </div>
    </footer>
  );
}
