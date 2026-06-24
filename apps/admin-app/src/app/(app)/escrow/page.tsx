"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { KpiCard } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Vault, Wallet, Clock } from "lucide-react";
import { useAdminEscrow, useReleaseEscrow } from "@/hooks/admin/useAdminPayments";
import { useAdminStore } from "@/store/useAdminStore";
import { formatNaira } from "@campus-ride/utils";

export default function AdminEscrowPage() {
  const { data: escrow, isLoading } = useAdminEscrow();
  const releaseEscrow = useReleaseEscrow();
  const { adminUser } = useAdminStore();

  const held = (escrow ?? []).filter((e) => e.status === "held");
  const released = (escrow ?? []).filter((e) => e.status === "released");

  return (
    <>
      <AdminTopbar title="Escrow Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiCard label="Funds Held" value={formatNaira(held.reduce((s, e) => s + e.amount, 0))} icon={Vault} loading={isLoading} />
          <KpiCard label="Funds Released" value={formatNaira(released.reduce((s, e) => s + e.amount, 0))} icon={Wallet} loading={isLoading} />
          <KpiCard label="Pending Settlements" value={String(held.length)} icon={Clock} loading={isLoading} />
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Platform Fee</TableHead>
                    <TableHead>Driver Payable</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(escrow ?? []).map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-mono text-neutral-900 dark:text-white">{e.booking?.booking_reference ?? "—"}</TableCell>
                      <TableCell>{formatNaira(e.amount)}</TableCell>
                      <TableCell>{formatNaira(e.platform_fee)}</TableCell>
                      <TableCell>{formatNaira(e.driver_payable)}</TableCell>
                      <TableCell><StatusBadge status={e.status} /></TableCell>
                      <TableCell>
                        {e.status === "held" && (
                          <Button size="sm" variant="gradient" isLoading={releaseEscrow.isPending} onClick={() => adminUser && releaseEscrow.mutate({ id: e.id, releasedBy: adminUser.id })}>
                            Release
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!escrow || escrow.length === 0) && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No escrow transactions yet.</TableCell></TableRow>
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
