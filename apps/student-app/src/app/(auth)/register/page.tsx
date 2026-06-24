"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { registerSchema, type RegisterInput } from "@campus-ride/utils/validations";
import { createClient } from "@campus-ride/api/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const password = watch("password") ?? "";

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName, phone: values.phone, university: values.university, student_id: values.studentId },
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    if (data.user) {
      await supabase.from("users").insert({
        id: data.user.id,
        email: values.email,
        phone: values.phone,
        full_name: values.fullName,
        role: "student",
      });
      await supabase.from("student_profiles").insert({
        user_id: data.user.id,
        student_id: values.studentId,
        university: values.university,
        campus: values.university,
      });
    }

    setSuccess(true);
    setTimeout(() => router.push("/login"), 2000);
  }

  if (success) {
    return (
      <AuthLayout title="Check your inbox" subtitle="">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50">
            <CheckCircle2 className="h-7 w-7 text-success-500" />
          </div>
          <p className="mt-4 text-sm text-neutral-600">
            We&apos;ve sent a confirmation link to your email. Verify your account, then log in to book your first trip.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" subtitle="Sign up with your student details to get started.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="flex items-start gap-2 rounded-lg bg-danger-50 p-3 text-sm text-danger-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {serverError}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" placeholder="Adeola Johnson" error={!!errors.fullName} {...register("fullName")} />
          {errors.fullName && <p className="text-xs text-danger-500">{errors.fullName.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@school.edu.ng" error={!!errors.email} {...register("email")} />
            {errors.email && <p className="text-xs text-danger-500">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" placeholder="08012345678" error={!!errors.phone} {...register("phone")} />
            {errors.phone && <p className="text-xs text-danger-500">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="university">University</Label>
            <Input id="university" placeholder="ABUAD" error={!!errors.university} {...register("university")} />
            {errors.university && <p className="text-xs text-danger-500">{errors.university.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="studentId">Student ID</Label>
            <Input id="studentId" placeholder="ABUAD/ENG/21/0042" error={!!errors.studentId} {...register("studentId")} />
            {errors.studentId && <p className="text-xs text-danger-500">{errors.studentId.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" error={!!errors.password} {...register("password")} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrength password={password} />
          {errors.password && <p className="text-xs text-danger-500">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••" error={!!errors.confirmPassword} {...register("confirmPassword")} />
          {errors.confirmPassword && <p className="text-xs text-danger-500">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" variant="gradient" className="w-full" isLoading={isSubmitting}>
          Create account
        </Button>

        <p className="text-center text-sm text-neutral-500">
          Already have an account? <Link href="/login" className="font-medium text-brand-600 hover:underline">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
