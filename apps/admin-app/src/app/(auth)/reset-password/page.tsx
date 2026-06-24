"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { resetPasswordSchema, type ResetPasswordInput } from "@campus-ride/utils/validations";
import { createClient } from "@campus-ride/api/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });
  const password = watch("password") ?? "";

  async function onSubmit(values: ResetPasswordInput) {
    setServerError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError(error.message);
      return;
    }
    router.push("/login");
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {serverError && <div className="rounded-lg bg-danger-50 p-3 text-sm text-danger-600">{serverError}</div>}
        <div className="space-y-1.5">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" placeholder="••••••••" error={!!errors.password} {...register("password")} />
          <PasswordStrength password={password} />
          {errors.password && <p className="text-xs text-danger-500">{errors.password.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••" error={!!errors.confirmPassword} {...register("confirmPassword")} />
          {errors.confirmPassword && <p className="text-xs text-danger-500">{errors.confirmPassword.message}</p>}
        </div>
        <Button type="submit" variant="gradient" className="w-full" isLoading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
