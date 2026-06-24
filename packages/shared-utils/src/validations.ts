import { z } from "zod";
import { NIGERIAN_PHONE_REGEX } from "@campus-ride/constants";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().min(3, "Enter your full name"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number"),
    university: z.string().min(2, "Enter your university"),
    studentId: z.string().min(3, "Enter your student ID"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/[0-9]/, "Add a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;
export const driverRegisterSchema = z
  .object({
    fullName: z.string().min(3, "Enter your full name"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/[0-9]/, "Add a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type DriverRegisterInput = z.infer<typeof driverRegisterSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Add an uppercase letter").regex(/[0-9]/, "Add a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const passengerInfoSchema = z.object({
  fullName: z.string().min(3, "Enter passenger full name"),
  phone: z.string().regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number"),
  email: z.string().email("Enter a valid email address"),
  nextOfKinName: z.string().min(3, "Enter next of kin name"),
  nextOfKinPhone: z.string().regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number"),
});
export type PassengerInfoInput = z.infer<typeof passengerInfoSchema>;

export const tripSearchSchema = z.object({
  originCampus: z.string().optional(),
  destinationCity: z.string().optional(),
  travelDate: z.string().optional(),
  minSeats: z.coerce.number().min(1).optional(),
});
export type TripSearchInput = z.infer<typeof tripSearchSchema>;

export const profileUpdateSchema = z.object({
  fullName: z.string().min(3, "Enter your full name"),
  phone: z.string().regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number"),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
});
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
