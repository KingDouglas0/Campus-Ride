"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminPayouts, useReleasePayout } from "@/hooks/admin/useAdminPayments";
import { useAdminStore } from "@/store/useAdminStore";
import { formatNaira } from "@campus-ride/utils";

export default function AdminPayoutsPage() {
  const { data: payouts, isLoading } = useAdminPayouts();
  const releasePayout = useReleasePayout();
  const { adminUser } = useAdminStore();

  return (
    <>
      <AdminTopbar title="Driver Payouts" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Scheduled For</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(payouts ?? []).map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-neutral-900 dark:text-white">{p.payout_reference}</TableCell>
                      <TableCell>{p.driver?.user?.full_name ?? "—"}</TableCell>
                      <TableCell>{formatNaira(p.amount)}</TableCell>
                      <TableCell>{p.scheduled_for ?? "—"}</TableCell>
                      <TableCell><StatusBadge status={p.status} /></TableCell>
                      <TableCell>
                        {p.status !== "paid" && (
                          <Button size="sm" variant="gradient" isLoading={releasePayout.isPending} onClick={() => adminUser && releasePayout.mutate({ id: p.id, processedBy: adminUser.id })}>
                            Release Payout
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!payouts || payouts.length === 0) && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No payouts scheduled yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
