"use client";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@campus-ride/ui";

const faqs = [
  { q: "How do I book a trip?", a: "Search for your route, select a trip and seat, fill in passenger details, and complete payment. You'll instantly receive a digital ticket with a QR code for boarding." },
  { q: "Are the drivers verified?", a: "Yes. Every driver on Campus Ride is verified, including license checks and vehicle inspection before they're approved to operate trips on the platform." },
  { q: "Can I cancel my booking?", a: "Yes, you can cancel from My Bookings up to 24 hours before departure. Refund eligibility depends on how close to departure you cancel." },
  { q: "What payment methods are supported?", a: "We support card payments (Visa, Mastercard, Verve), bank transfers, and USSD through our secure payment partner, Paystack." },
  { q: "What happens if my trip is cancelled?", a: "You'll be notified immediately via email and in-app notification, and you'll receive a full refund to your original payment method." },
  { q: "How do I board the bus?", a: "Show your digital ticket (QR code) on your phone at the pickup point. The driver will scan it to confirm your boarding." },
  { q: "Can I change my seat after booking?", a: "Seat changes can be made up to 48 hours before departure by contacting our support team through the app." },
  { q: "Is my personal information safe?", a: "Absolutely. We use industry-standard encryption and never share your data with third parties. Your payment is processed securely by Paystack." },
];

export function FAQ() {
  return (
    <section className="py-28">
      <div className="container max-w-3xl">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">FAQ</span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Frequently asked questions</h2>
          <p className="mt-4 text-neutral-500">Everything you need to know about using Campus Ride.</p>
        </div>

        <Accordion type="single" collapsible className="mt-12 divide-y divide-neutral-100 rounded-2xl border border-neutral-100 bg-white">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="px-6 first:pt-2 last:pb-2">
              <AccordionTrigger className="py-4 text-left text-sm font-medium text-neutral-900 hover:text-brand-600">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-neutral-500">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
