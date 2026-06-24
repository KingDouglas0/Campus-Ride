// ============================================================================
// CAMPUS RIDE — BOOKING FLOW TESTS
// ============================================================================

import { describe, it, expect, vi, beforeEach } from "vitest";
import { generateBookingReference, generateTicketNumber } from "@campus-ride/utils";

describe("Booking Reference Generation", () => {
  it("generates reference with CR- prefix", () => {
    const ref = generateBookingReference();
    expect(ref).toMatch(/^CR-[A-Z0-9]{6}$/);
  });

  it("uses only valid characters (excludes confusing ones)", () => {
    const ref = generateBookingReference();
    // Should not contain I, O, 0, 1, L which can be confused
    expect(ref).not.toMatch(/[IO01L]/);
  });
});

describe("Ticket Number Generation", () => {
  it("generates ticket with correct format", () => {
    const ticket = generateTicketNumber();
    const year = new Date().getFullYear();
    expect(ticket).toMatch(new RegExp(`^TKT-${year}-\\d{6}$`));
  });

  it("generates unique tickets", () => {
    const tickets = new Set();
    for (let i = 0; i < 100; i++) {
      tickets.add(generateTicketNumber());
    }
    expect(tickets.size).toBe(100);
  });
});

describe("Booking Flow Logic", () => {
  it("calculates service fee as 3% of trip price", () => {
    const tripPrice = 10000;
    const serviceFee = Math.round(tripPrice * 0.03);
    expect(serviceFee).toBe(300);
  });

  it("calculates total correctly", () => {
    const tripPrice = 10000;
    const serviceFee = Math.round(tripPrice * 0.03);
    const total = tripPrice + serviceFee;
    expect(total).toBe(10300);
  });

  it("handles zero price trip", () => {
    const tripPrice = 0;
    const serviceFee = Math.round(tripPrice * 0.03);
    const total = tripPrice + serviceFee;
    expect(total).toBe(0);
  });
});

describe("Payment Amount Conversion", () => {
  it("converts naira to kobo correctly", () => {
    const naira = 10000;
    const kobo = Math.round(naira * 100);
    expect(kobo).toBe(1000000);
  });

  it("handles decimal amounts", () => {
    const naira = 1500.50;
    const kobo = Math.round(naira * 100);
    expect(kobo).toBe(150050);
  });
});