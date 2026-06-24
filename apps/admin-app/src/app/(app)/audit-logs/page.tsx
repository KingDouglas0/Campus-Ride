"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Badge } from "@campus-ride/ui";
import { useAuditLogs } from "@/hooks/admin/useAuditLogs";

export default function AdminAuditLogsPage() {
  const { data: logs, isLoading } = useAuditLogs();

  return (
    <>
      <AdminTopbar title="Audit Logs" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <p className="text-sm text-neutral-500">
          Immutable record of every sensitive action across the platform — logins, approvals, refunds, payouts, and system changes. No update or delete policy exists on this table.
        </p>
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Actor</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(logs ?? []).map((log: any) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <p className="font-medium text-neutral-900 dark:text-white">{log.actor?.full_name ?? "System"}</p>
                        <p className="text-xs text-neutral-400">{log.actor_role}</p>
                      </TableCell>
                      <TableCell><Badge variant="neutral">{log.action}</Badge></TableCell>
                      <TableCell className="text-xs text-neutral-500">{log.entity_type} · {log.entity_id?.slice(0, 8) ?? "—"}</TableCell>
                      <TableCell className="text-xs text-neutral-400">{new Date(log.created_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {(!logs || logs.length === 0) && (
                    <TableRow><TableCell colSpan={4} className="py-10 text-center text-neutral-400">No audit events recorded yet.</TableCell></TableRow>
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
