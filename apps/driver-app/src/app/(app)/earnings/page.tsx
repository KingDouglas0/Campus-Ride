"use client";

import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { KpiCard } from "@campus-ride/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Wallet, Clock, CheckCircle2 } from "lucide-react";
import { useDriverStore } from "@/store/useDriverStore";
import { useDriverDashboard } from "@/hooks/driver/useDriverDashboard";
import { useDriverEarningsHistory, useDriverPayoutHistory } from "@/hooks/driver/useDriverEarnings";
import { formatNaira, formatDate } from "@campus-ride/utils";

export default function DriverEarningsPage() {
  const { driverProfile } = useDriverStore();
  const { data: stats, isLoading: statsLoading } = useDriverDashboard(driverProfile?.id);
  const { data: history, isLoading: historyLoading } = useDriverEarningsHistory(driverProfile?.id);
  const { data: payouts } = useDriverPayoutHistory(driverProfile?.id);

  return (
    <>
      <DriverTopbar title="Earnings" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <KpiCard label="Total Earnings" value={formatNaira(stats?.total_earnings ?? 0)} icon={Wallet} loading={statsLoading} />
          <KpiCard label="Pending (Escrow)" value={formatNaira(stats?.pending_earnings ?? 0)} icon={Clock} loading={statsLoading} />
          <KpiCard label="Completed Trips" value={String(stats?.completed_trips ?? 0)} icon={CheckCircle2} loading={statsLoading} />
        </div>

        <Card>
          <CardHeader><CardTitle>Trip Earnings</CardTitle></CardHeader>
          <CardContent className="p-0">
            {historyLoading ? (
              <div className="space-y-3 p-5">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>Booking</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(history ?? []).map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-mono text-neutral-900 dark:text-white">{e.booking?.booking_reference ?? "—"}</TableCell>
                      <TableCell>{formatNaira(e.driver_payable)}</TableCell>
                      <TableCell><StatusBadge status={e.status} /></TableCell>
                      <TableCell>{formatDate(e.held_at)}</TableCell>
                    </TableRow>
                  ))}
                  {(!history || history.length === 0) && <TableRow><TableCell colSpan={4} className="py-10 text-center text-neutral-400">No earnings recorded yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Payout History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {(payouts ?? []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-neutral-900 dark:text-white">{p.payout_reference}</TableCell>
                    <TableCell>{formatNaira(p.amount)}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                  </TableRow>
                ))}
                {(!payouts || payouts.length === 0) && <TableRow><TableCell colSpan={3} className="py-10 text-center text-neutral-400">No payouts yet. Payouts are released by Admin.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
