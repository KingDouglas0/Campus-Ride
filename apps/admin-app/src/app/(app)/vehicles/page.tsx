"use client";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminVehicles } from "@/hooks/admin/useAdminVehicles";

export default function AdminVehiclesPage() {
  const { data: vehicles, isLoading } = useAdminVehicles();

  return (
    <>
      <AdminTopbar title="Vehicle Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plate Number</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Documents</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(vehicles ?? []).map((v: any) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium text-neutral-900 dark:text-white">{v.vehicle_plate_number}</TableCell>
                      <TableCell>{v.vehicle_model}</TableCell>
                      <TableCell className="capitalize">{v.vehicle_type.replace("_", " ")}</TableCell>
                      <TableCell>{v.vehicle_capacity}</TableCell>
                      <TableCell>{v.user?.full_name}</TableCell>
                      <TableCell><StatusBadge status={v.is_verified ? "approved" : "pending"} /></TableCell>
                      <TableCell>{v.documents?.length ?? 0} on file</TableCell>
                    </TableRow>
                  ))}
                  {(!vehicles || vehicles.length === 0) && (
                    <TableRow><TableCell colSpan={7} className="py-10 text-center text-neutral-400">No vehicles registered yet.</TableCell></TableRow>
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
