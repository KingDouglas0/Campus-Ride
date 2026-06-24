// ============================================================================
// CAMPUS RIDE — FORMAT NAIRA TESTS
// ============================================================================

import { describe, it, expect } from "vitest";
import { formatNaira, formatDate, formatTime, generateBookingReference, generateTicketNumber } from "@campus-ride/utils";

describe("formatNaira", () => {
  it("formats positive amounts correctly", () => {
    expect(formatNaira(1000)).toBe("₦1,000");
    expect(formatNaira(1500.5)).toBe("₦1,501"); // rounds to nearest
    expect(formatNaira(1000000)).toBe("₦1,000,000");
  });

  it("formats zero correctly", () => {
    expect(formatNaira(0)).toBe("₦0");
  });

  it("handles negative amounts", () => {
    expect(formatNaira(-500)).toBe("-₦500");
  });
});

describe("formatDate", () => {
  it("formats ISO date strings", () => {
    const result = formatDate("2024-01-15");
    expect(result).toContain("Jan");
    expect(result).toContain("15");
    expect(result).toContain("2024");
  });

  it("handles Date objects", () => {
    const result = formatDate(new Date("2024-06-20"));
    expect(result).toContain("Jun");
    expect(result).toContain("20");
    expect(result).toContain("2024");
  });

  it("accepts custom options", () => {
    const result = formatDate("2024-01-15", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    expect(result).toBe("Monday, January 15, 2024");
  });
});

describe("formatTime", () => {
  it("formats 24-hour time to 12-hour format", () => {
    expect(formatTime("14:30")).toBe("2:30 PM");
    expect(formatTime("09:15")).toBe("9:15 AM");
    expect(formatTime("00:00")).toBe("12:00 AM");
    expect(formatTime("12:00")).toBe("12:00 PM");
  });
});

describe("generateBookingReference", () => {
  it("generates reference with correct prefix", () => {
    const ref = generateBookingReference();
    expect(ref).toMatch(/^CR-[A-Z0-9]{6}$/);
  });

  it("generates unique references", () => {
    const refs = new Set();
    for (let i = 0; i < 100; i++) {
      refs.add(generateBookingReference());
    }
    expect(refs.size).toBe(100);
  });
});

describe("generateTicketNumber", () => {
  it("generates ticket number with correct format", () => {
    const ticket = generateTicketNumber();
    const year = new Date().getFullYear();
    expect(ticket).toMatch(new RegExp(`^TKT-${year}-\\d{6}$`));
  });

  it("generates unique ticket numbers", () => {
    const tickets = new Set();
    for (let i = 0; i < 100; i++) {
      tickets.add(generateTicketNumber());
    }
    expect(tickets.size).toBe(100);
  });
});