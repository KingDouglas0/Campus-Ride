"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { useAuthStore } from "@/store/useAuthStore";
import { createClient } from "@campus-ride/api/supabase/client";

// Student App is now its own standalone deployment (student.campusride.com).
// Any authenticated Supabase user used to be let in here regardless of role —
// now that drivers and staff have entirely separate apps/domains, a non-student
// account should be told clearly rather than silently shown a student dashboard.
const DRIVER_APP_URL = process.env.NEXT_PUBLIC_DRIVER_APP_URL ?? "https://driver.campusride.com";
const ADMIN_APP_URL = process.env.NEXT_PUBLIC_ADMIN_APP_URL ?? "https://admin.campusride.com";

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  const { setUser, setProfile, setLoading } = useAuthStore();
  const router = useRouter();
  const [wrongRoleUrl, setWrongRoleUrl] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/login");
        return;
      }
      const { data: profileUser } = await supabase.from("users").select("*").eq("id", authUser.id).single();

      if (!profileUser) {
        router.push("/login");
        return;
      }

      if (profileUser.role === "driver") {
        setWrongRoleUrl(DRIVER_APP_URL);
        setLoading(false);
        return;
      }
      if (profileUser.role !== "student") {
        setWrongRoleUrl(ADMIN_APP_URL);
        setLoading(false);
        return;
      }

      const { data: studentProfile } = await supabase.from("student_profiles").select("*").eq("user_id", authUser.id).single();
      setUser(profileUser);
      setProfile(studentProfile ?? null);
      setLoading(false);
    }

    loadUser();
  }, [router, setUser, setProfile, setLoading]);

  if (wrongRoleUrl) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-neutral-50 px-6 text-center">
        <ShieldOff className="h-10 w-10 text-danger-500" />
        <h1 className="text-lg font-semibold text-neutral-900">Wrong App for This Account</h1>
        <p className="max-w-sm text-sm text-neutral-500">
          This account isn&apos;t a student account. Head over to{" "}
          <a href={wrongRoleUrl} className="font-medium text-brand-600 underline">{wrongRoleUrl}</a> to continue.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-neutral-50/50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
