"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { useNotifications } from "@/hooks/useNotifications";

export function Topbar() {
  const { user } = useAuthStore();
  const { data: notifications } = useNotifications(user?.id);
  const unread = notifications?.filter((n) => !n.is_read).length ?? 0;

  return (
    <header className="flex h-18 items-center justify-between border-b border-neutral-100 bg-white px-6">
      <div />
      <div className="flex items-center gap-4">
        <Link href="/notifications" className="relative rounded-full p-2 text-neutral-500 hover:bg-neutral-50">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-500 text-[10px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-sm font-semibold text-white">
            {user?.full_name?.charAt(0) ?? "S"}
          </div>
          <div className="hidden text-sm sm:block">
            <p className="font-medium text-neutral-900">{user?.full_name ?? "Student"}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
