"use client";

import { CheckCheck, BellOff } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { useNotifications, useMarkNotificationRead } from "@/hooks/useNotifications";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@campus-ride/utils";
import type { NotificationType } from "@campus-ride/types";

const iconMap: Record<NotificationType, string> = {
  booking_confirmed: "🎫",
  driver_assigned: "🚐",
  trip_reminder: "⏰",
  trip_completed: "✅",
  trip_cancelled: "⚠️",
  refund_processed: "💸",
  support_reply: "💬",
};

export default function NotificationsPage() {
  const { user } = useAuthStore();
  const { data: notifications, isLoading } = useNotifications(user?.id);
  const markRead = useMarkNotificationRead();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Notifications</h1>
        {notifications?.some((n) => !n.is_read) && (
          <Button variant="ghost" size="sm"><CheckCheck className="h-4 w-4" /> Mark all read</Button>
        )}
      </div>

      <Card>
        <CardContent className="divide-y divide-neutral-100 p-0">
          {isLoading ? (
            <div className="space-y-4 p-5">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : notifications && notifications.length > 0 ? (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => markRead.mutate(n.id)}
                className={cn("flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-neutral-50", !n.is_read && "bg-brand-50/40")}
              >
                <span className="text-xl">{iconMap[n.type]}</span>
                <div className="flex-1">
                  <p className="font-medium text-neutral-900">{n.title}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">{n.message}</p>
                  <p className="mt-1 text-xs text-neutral-400">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center gap-3 p-14 text-center text-neutral-400">
              <BellOff className="h-8 w-8" />
              <p className="text-sm">You&apos;re all caught up — no notifications yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
