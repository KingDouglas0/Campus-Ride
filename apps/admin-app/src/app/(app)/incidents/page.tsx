"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { MoreHorizontal } from "lucide-react";
import { useIncidents, useUpdateIncident } from "@/hooks/admin/useAdminIncidents";
import type { IncidentStatus } from "@campus-ride/types/admin";

const statuses: IncidentStatus[] = ["reported", "investigating", "resolved", "closed"];

export default function AdminIncidentsPage() {
  const { data: incidents, isLoading } = useIncidents();
  const updateIncident = useUpdateIncident();

  return (
    <>
      <AdminTopbar title="Incident Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Incident</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reported</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(incidents ?? []).map((inc: any) => (
                    <TableRow key={inc.id}>
                      <TableCell>
                        <p className="font-medium text-neutral-900 dark:text-white">{inc.incident_number}</p>
                        <p className="max-w-xs truncate text-xs text-neutral-400">{inc.description}</p>
                      </TableCell>
                      <TableCell className="capitalize">{inc.category.replace(/_/g, " ")}</TableCell>
                      <TableCell><StatusBadge status={inc.severity} /></TableCell>
                      <TableCell><StatusBadge status={inc.status} /></TableCell>
                      <TableCell>{new Date(inc.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {statuses.filter((s) => s !== inc.status).map((s) => (
                              <DropdownMenuItem key={s} onClick={() => updateIncident.mutate({ id: inc.id, status: s })}>Mark {s}</DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!incidents || incidents.length === 0) && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No incidents reported yet.</TableCell></TableRow>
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
