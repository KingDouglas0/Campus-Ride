"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, AlertCircle, CheckCircle2, MapPin } from "lucide-react";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { driverRegisterSchema, type DriverRegisterInput } from "@campus-ride/utils/validations";
import { createClient } from "@campus-ride/api/supabase/client";

export default function DriverRegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register, handleSubmit, formState: { errors, isSubmitting },
  } = useForm<DriverRegisterInput>({
    resolver: zodResolver(driverRegisterSchema),
  });

  async function onSubmit(values: DriverRegisterInput) {
    setServerError(null);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { full_name: values.fullName, phone: values.phone, role: "driver" } },
    });

    if (error) { setServerError(error.message); return; }

    if (data.user) {
      await supabase.from("users").insert({ id: data.user.id, email: values.email, phone: values.phone, full_name: values.fullName, role: "driver" });
      await supabase.from("drivers").insert({
        user_id: data.user.id,
        license_number: "PENDING",
        license_expiry: new Date().toISOString().split("T")[0],
        vehicle_plate_number: "PENDING",
        vehicle_type: "sienna",
        vehicle_model: "PENDING",
        vehicle_capacity: 4,
        is_verified: false,
      });
    }

    setSuccess(true);
    setTimeout(() => router.push("/login?redirectTo=/onboarding"), 2000);
  }

  if (success) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-mesh px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50">
          <CheckCircle2 className="h-7 w-7 text-success-500" />
        </div>
        <h1 className="text-xl font-bold text-neutral-900">Account created!</h1>
        <p className="max-w-sm text-sm text-neutral-500">Check your email to confirm your account, then log in to complete onboarding.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh px-6 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-2 font-semibold text-neutral-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><MapPin className="h-4 w-4" /></span>
          Campus Ride <span className="text-xs font-normal text-neutral-400">Driver</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Drive with Campus Ride</h1>
        <p className="mt-2 text-sm text-neutral-500">Create your driver account to start onboarding.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          {serverError && (
            <div className="flex items-start gap-2 rounded-lg bg-danger-50 p-3 text-sm text-danger-600">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {serverError}
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input placeholder="Adeola Johnson" {...register("fullName" as const)} />
            {errors.fullName && <p className="text-xs text-danger-500">{String(errors.fullName.message)}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="you@example.com" {...register("email" as const)} />
            {errors.email && <p className="text-xs text-danger-500">{String(errors.email.message)}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input placeholder="08012345678" {...register("phone" as const)} />
            {errors.phone && <p className="text-xs text-danger-500">{String(errors.phone.message)}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Password</Label>
            <div className="relative">
              <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...register("password" as const)} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-danger-500">{String(errors.password.message)}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Confirm Password</Label>
            <Input type="password" placeholder="••••••••" {...register("confirmPassword" as const)} />
            {errors.confirmPassword && <p className="text-xs text-danger-500">{String(errors.confirmPassword.message)}</p>}
          </div>

          <Button type="submit" variant="gradient" className="w-full" isLoading={isSubmitting}>Create Driver Account</Button>
          <p className="text-center text-sm text-neutral-500">
            Already registered? <Link href="/login?redirectTo=/" className="font-medium text-brand-600 hover:underline">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
