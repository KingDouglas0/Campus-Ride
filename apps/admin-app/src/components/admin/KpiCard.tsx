"use client";
import { type LucideIcon, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { cn } from "@campus-ride/utils";

export function KpiCard({
  label, value, icon: Icon, trend, loading,
}: { label: string; value: string; icon: LucideIcon; trend?: number; loading?: boolean }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        {loading ? (
          <Skeleton className="mt-3 h-8 w-24" />
        ) : (
          <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">{value}</p>
        )}
        {trend !== undefined && !loading && (
          <p className={cn("mt-1 flex items-center gap-1 text-xs font-medium", trend >= 0 ? "text-success-600" : "text-danger-600")}>
            {trend >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            {Math.abs(trend)}% vs last period
          </p>
        )}
      </CardContent>
    </Card>
  );
}
