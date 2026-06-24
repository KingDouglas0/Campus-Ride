"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@campus-ride/ui";
import { useAdminRoutes, useCreateRoute, useToggleRouteActive } from "@/hooks/admin/useAdminRoutes";
import { formatNaira } from "@campus-ride/utils";

export default function AdminRoutesPage() {
  const { data: routes, isLoading } = useAdminRoutes();
  const createRoute = useCreateRoute();
  const toggleActive = useToggleRouteActive();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ origin_campus: "", origin_state: "", destination_city: "", destination_state: "", estimated_duration_minutes: 180, base_price: 5000, distance_km: 100 });

  async function handleCreate() {
    await createRoute.mutateAsync(form as any);
    setOpen(false);
  }

  return (
    <>
      <AdminTopbar title="Route Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient"><Plus className="h-4 w-4" /> Create Route</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Route</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Origin Campus</Label><Input value={form.origin_campus} onChange={(e) => setForm({ ...form, origin_campus: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Origin State</Label><Input value={form.origin_state} onChange={(e) => setForm({ ...form, origin_state: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Destination City</Label><Input value={form.destination_city} onChange={(e) => setForm({ ...form, destination_city: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Destination State</Label><Input value={form.destination_state} onChange={(e) => setForm({ ...form, destination_state: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Distance (km)</Label><Input type="number" value={form.distance_km} onChange={(e) => setForm({ ...form, distance_km: Number(e.target.value) })} /></div>
                  <div className="space-y-1.5"><Label>Duration (mins)</Label><Input type="number" value={form.estimated_duration_minutes} onChange={(e) => setForm({ ...form, estimated_duration_minutes: Number(e.target.value) })} /></div>
                  <div className="col-span-2 space-y-1.5"><Label>Base Price (₦)</Label><Input type="number" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: Number(e.target.value) })} /></div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button variant="gradient" isLoading={createRoute.isPending} onClick={handleCreate}>Create Route</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Origin</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Base Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(routes ?? []).map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium text-neutral-900 dark:text-white">{r.origin_campus}</TableCell>
                      <TableCell>{r.destination_city}</TableCell>
                      <TableCell>{r.distance_km ? `${r.distance_km} km` : "—"}</TableCell>
                      <TableCell>{Math.round(r.estimated_duration_minutes / 60)}h {r.estimated_duration_minutes % 60}m</TableCell>
                      <TableCell>{formatNaira(r.base_price)}</TableCell>
                      <TableCell><StatusBadge status={r.is_active ? "approved" : "rejected"} /></TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => toggleActive.mutate({ id: r.id, isActive: !r.is_active })}>
                          {r.is_active ? "Deactivate" : "Activate"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
