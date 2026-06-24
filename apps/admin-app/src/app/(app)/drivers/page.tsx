"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminDrivers } from "@/hooks/admin/useAdminDrivers";

export default function AdminDriversPage() {
  const { data: drivers, isLoading } = useAdminDrivers();
  const [search, setSearch] = useState("");

  const filtered = (drivers ?? []).filter((d) =>
    d.user?.full_name?.toLowerCase().includes(search.toLowerCase()) || d.vehicle_plate_number.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <AdminTopbar title="Driver Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <Input className="pl-9" placeholder="Search by name or plate number..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Risk Score</TableHead>
                    <TableHead>Trips</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((d) => (
                    <TableRow key={d.id} className="cursor-pointer">
                      <TableCell>
                        <Link href={`/drivers/${d.id}`} className="font-medium text-neutral-900 hover:text-brand-600 dark:text-white">
                          {d.user?.full_name ?? "—"}
                        </Link>
                        <p className="text-xs text-neutral-400">{d.user?.phone}</p>
                      </TableCell>
                      <TableCell><StatusBadge status={d.is_verified ? "approved" : "pending"} /></TableCell>
                      <TableCell>
                        <StatusBadge status={d.risk?.tier ?? "normal"} />
                      </TableCell>
                      <TableCell>{d.vehicle_model} · {d.vehicle_plate_number}</TableCell>
                      <TableCell>{d.risk?.score?.toFixed(0) ?? "100"}</TableCell>
                      <TableCell>{d.total_trips}</TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-400">No drivers found.</TableCell></TableRow>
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
