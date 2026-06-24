"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldAlert, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { useAuthStore } from "@/store/useAuthStore";
import { profileUpdateSchema, type ProfileUpdateInput } from "@campus-ride/utils/validations";
import { createClient } from "@campus-ride/api/supabase/client";
import { formatDate } from "@campus-ride/utils";

export default function ProfilePage() {
  const { user, profile, setUser } = useAuthStore();
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: user?.full_name ?? "",
      phone: user?.phone ?? "",
      emergencyContactName: profile?.emergency_contact_name ?? "",
      emergencyContactPhone: profile?.emergency_contact_phone ?? "",
    },
  });

  async function onSubmit(values: ProfileUpdateInput) {
    if (!user) return;
    const supabase = createClient();
    await supabase.from("users").update({ full_name: values.fullName, phone: values.phone }).eq("id", user.id);
    await supabase
      .from("student_profiles")
      .update({ emergency_contact_name: values.emergencyContactName, emergency_contact_phone: values.emergencyContactPhone })
      .eq("user_id", user.id);
    setUser({ ...user, full_name: values.fullName, phone: values.phone });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Profile</h1>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>Student ID {profile?.student_id} · Joined {user && formatDate(user.created_at)}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input error={!!errors.fullName} {...register("fullName")} />
              {errors.fullName && <p className="text-xs text-danger-500">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user?.email ?? ""} disabled />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input error={!!errors.phone} {...register("phone")} />
              {errors.phone && <p className="text-xs text-danger-500">{errors.phone.message}</p>}
            </div>

            <div className="space-y-4 border-t border-neutral-100 pt-4">
              <div className="flex items-center gap-2 text-sm font-medium text-neutral-900">
                <ShieldAlert className="h-4 w-4 text-warning-500" /> Emergency Contact
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Contact Name</Label>
                  <Input {...register("emergencyContactName")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Contact Phone</Label>
                  <Input {...register("emergencyContactPhone")} />
                </div>
              </div>
            </div>

            <Button type="submit" variant="gradient" isLoading={isSubmitting}>
              <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
