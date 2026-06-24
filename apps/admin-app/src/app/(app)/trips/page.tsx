"use client";

import { useState } from "react";
import { Copy, MoreHorizontal } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { CreateTripDialog } from "@/components/admin/CreateTripDialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@campus-ride/ui";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@campus-ride/ui";
import { useAdminTrips, useUpdateTripStatus } from "@/hooks/admin/useAdminTrips";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";
import type { TripStatus } from "@campus-ride/types";

const statuses: TripStatus[] = ["scheduled", "boarding", "in_progress", "completed", "cancelled"];

export default function AdminTripsPage() {
  const { data: trips, isLoading } = useAdminTrips();
  const updateStatus = useUpdateTripStatus();
  const [filter, setFilter] = useState<string>("all");

  const filtered = (trips ?? []).filter((t) => filter === "all" || t.status === filter);

  return (
    <>
      <AdminTopbar title="Trip Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Filter status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {statuses.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <CreateTripDialog />
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium text-neutral-900 dark:text-white">{t.route?.origin_campus} → {t.route?.destination_city}</TableCell>
                      <TableCell>{formatDate(t.departure_date)}</TableCell>
                      <TableCell>{formatTime(t.departure_time)}</TableCell>
                      <TableCell>{formatNaira(t.price)}</TableCell>
                      <TableCell>{t.available_seats}/{t.total_seats}</TableCell>
                      <TableCell><StatusBadge status={t.status} /></TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {statuses.filter((s) => s !== t.status).map((s) => (
                              <DropdownMenuItem key={s} onClick={() => updateStatus.mutate({ id: t.id, status: s })}>
                                Mark as {s.replace("_", " ")}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuItem><Copy className="h-3.5 w-3.5" /> Duplicate Trip</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow><TableCell colSpan={7} className="py-10 text-center text-neutral-400">No trips match this filter.</TableCell></TableRow>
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
