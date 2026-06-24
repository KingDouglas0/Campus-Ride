"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useAdminStore } from "@/store/useAdminStore";
import { createClient } from "@campus-ride/api/supabase/client";
import { ShieldOff } from "lucide-react";

const STAFF_ROLES = ["admin", "super_admin", "operations_manager", "finance_manager", "support_agent"];

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { adminUser, setAdminUser, setLoading, isLoading } = useAdminStore();
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadAdmin() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/login?redirectTo=/");
        return;
      }
      const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();

      if (!profile || !STAFF_ROLES.includes(profile.role)) {
        setDenied(true);
        setLoading(false);
        return;
      }

      setAdminUser(profile);
      setLoading(false);
    }

    loadAdmin();
  }, [router, setAdminUser, setLoading]);

  if (denied) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-neutral-50 text-center dark:bg-neutral-950">
        <ShieldOff className="h-10 w-10 text-danger-500" />
        <h1 className="text-lg font-semibold text-neutral-900 dark:text-white">Access Restricted</h1>
        <p className="max-w-sm text-sm text-neutral-500">
          Your account doesn&apos;t have permission to view the Campus Ride Admin Platform. Contact a super admin if you believe this is a mistake.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-neutral-950" />;
  }

  return (
    <div className="flex min-h-screen bg-neutral-50/50 dark:bg-neutral-950">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
