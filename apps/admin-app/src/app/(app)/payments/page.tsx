"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminPayments } from "@/hooks/admin/useAdminPayments";
import { formatNaira } from "@campus-ride/utils";

export default function AdminPaymentsPage() {
  const { data: payments, isLoading } = useAdminPayments();

  return (
    <>
      <AdminTopbar title="Payment Management" />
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
                    <TableHead>Student</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Paid At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(payments ?? []).map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-neutral-900 dark:text-white">{p.paystack_reference}</TableCell>
                      <TableCell>{p.booking?.passenger_full_name ?? "—"}</TableCell>
                      <TableCell>{formatNaira(p.amount)}</TableCell>
                      <TableCell className="capitalize">{p.channel ?? "—"}</TableCell>
                      <TableCell><StatusBadge status={p.status} /></TableCell>
                      <TableCell>{p.paid_at ? new Date(p.paid_at).toLocaleString() : "—"}</TableCell>
                    </TableRow>
                  ))}
                  {(!payments || payments.length === 0) && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No payments recorded yet.</TableCell></TableRow>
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
