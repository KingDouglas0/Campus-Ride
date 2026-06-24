"use client";

import { BellOff } from "lucide-react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useNotifications, useMarkNotificationRead } from "@/hooks/useNotifications";
import { cn } from "@campus-ride/utils";
import type { NotificationType } from "@campus-ride/types";

const iconMap: Partial<Record<NotificationType, string>> = {
  booking_confirmed: "🎫",
  driver_assigned: "🚐",
  trip_reminder: "⏰",
  trip_completed: "✅",
  trip_cancelled: "⚠️",
  refund_processed: "💸",
};
const fallbackIcon = "🔔";

export default function DriverNotificationsPage() {
  const { driverUser } = useDriverStore();
  const { data: notifications, isLoading } = useNotifications(driverUser?.id);
  const markRead = useMarkNotificationRead();

  return (
    <>
      <DriverTopbar title="Notifications" />
      <main className="flex-1 space-y-4 p-5 lg:p-8">
        <Card>
          <CardContent className="divide-y divide-neutral-100 p-0 dark:divide-neutral-800">
            {isLoading ? (
              <div className="space-y-4 p-5">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : notifications && notifications.length > 0 ? (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markRead.mutate(n.id)}
                  className={cn("flex w-full items-start gap-4 p-5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900", !n.is_read && "bg-brand-50/40 dark:bg-brand-500/5")}
                >
                  <span className="text-xl">{iconMap[n.type] ?? fallbackIcon}</span>
                  <div className="flex-1">
                    <p className="font-medium text-neutral-900 dark:text-white">{n.title}</p>
                    <p className="mt-0.5 text-sm text-neutral-500">{n.message}</p>
                    <p className="mt-1 text-xs text-neutral-400">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                  {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                </button>
              ))
            ) : (
              <div className="flex flex-col items-center gap-3 p-14 text-center text-neutral-400">
                <BellOff className="h-8 w-8" />
                <p className="text-sm">No notifications yet — trip assignments and updates will show up here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
