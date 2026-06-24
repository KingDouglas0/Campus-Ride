// ============================================================================
// CAMPUS RIDE — VALIDATION TESTS
// ============================================================================

import { describe, it, expect } from "vitest";
import { loginSchema, registerSchema, driverRegisterSchema, passengerInfoSchema } from "@campus-ride/utils/validations";

describe("loginSchema", () => {
  it("validates correct email and password", () => {
    const result = loginSchema.safeParse({
      email: "student@university.edu.ng",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("email");
    }
  });

  it("rejects short password", () => {
    const result = loginSchema.safeParse({
      email: "student@university.edu.ng",
      password: "short",
    });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const validInput = {
    fullName: "Adeola Johnson",
    email: "adeola@university.edu.ng",
    phone: "08012345678",
    university: "University of Lagos",
    studentId: "UNILAG/CS/21/0042",
    password: "SecurePass123",
    confirmPassword: "SecurePass123",
  };

  it("validates correct input", () => {
    const result = registerSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejects invalid Nigerian phone", () => {
    const result = registerSchema.safeParse({ ...validInput, phone: "1234567890" });
    expect(result.success).toBe(false);
  });

  it("rejects password without uppercase", () => {
    const result = registerSchema.safeParse({ ...validInput, password: "securepass123", confirmPassword: "securepass123" });
    expect(result.success).toBe(false);
  });

  it("rejects password without number", () => {
    const result = registerSchema.safeParse({ ...validInput, password: "SecurePassword", confirmPassword: "SecurePassword" });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...validInput, confirmPassword: "DifferentPass123" });
    expect(result.success).toBe(false);
  });

  it("rejects short full name", () => {
    const result = registerSchema.safeParse({ ...validInput, fullName: "Ab" });
    expect(result.success).toBe(false);
  });
});

describe("driverRegisterSchema", () => {
  const validInput = {
    fullName: "Chidi Okonkwo",
    email: "chidi@driver.com",
    phone: "08098765432",
    password: "DriverPass123",
    confirmPassword: "DriverPass123",
  };

  it("validates correct input", () => {
    const result = driverRegisterSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejects invalid phone", () => {
    const result = driverRegisterSchema.safeParse({ ...validInput, phone: "not-a-phone" });
    expect(result.success).toBe(false);
  });
});

describe("passengerInfoSchema", () => {
  const validInput = {
    fullName: "Adeola Johnson",
    phone: "08012345678",
    email: "adeola@university.edu.ng",
    nextOfKinName: "Mrs. Johnson",
    nextOfKinPhone: "08087654321",
  };

  it("validates correct input", () => {
    const result = passengerInfoSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejects invalid next of kin phone", () => {
    const result = passengerInfoSchema.safeParse({ ...validInput, nextOfKinPhone: "123" });
    expect(result.success).toBe(false);
  });
});