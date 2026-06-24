"use client";

import Link from "next/link";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useSupportTickets } from "@/hooks/admin/useAdminSupport";

export default function AdminSupportPage() {
  const { data: tickets, isLoading } = useSupportTickets();

  return (
    <>
      <AdminTopbar title="Customer Support Center" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Requester</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(tickets ?? []).map((t: any) => (
                    <TableRow key={t.id} className="cursor-pointer">
                      <TableCell>
                        <Link href={`/support/${t.id}`} className="font-medium text-neutral-900 hover:text-brand-600 dark:text-white">
                          {t.ticket_number}
                        </Link>
                        <p className="text-xs text-neutral-400">{t.subject}</p>
                      </TableCell>
                      <TableCell>{t.requester?.full_name ?? "—"}</TableCell>
                      <TableCell className="capitalize">{t.category}</TableCell>
                      <TableCell><StatusBadge status={t.priority} /></TableCell>
                      <TableCell><StatusBadge status={t.status} /></TableCell>
                      <TableCell>{new Date(t.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {(!tickets || tickets.length === 0) && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No support tickets yet.</TableCell></TableRow>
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
