"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { FileText, ShieldCheck, ShieldX, ShieldAlert, Phone, Mail, Star } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Textarea } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminDriver, useUpdateDriverVerification } from "@/hooks/admin/useAdminDrivers";
import { useAdminStore } from "@/store/useAdminStore";

export default function DriverProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: driver, isLoading } = useAdminDriver(id);
  const updateVerification = useUpdateDriverVerification();
  const { adminUser } = useAdminStore();
  const [notes, setNotes] = useState("");

  if (isLoading || !driver) {
    return (
      <>
        <AdminTopbar title="Driver Profile" />
        <main className="p-8"><Skeleton className="h-96 w-full rounded-2xl" /></main>
      </>
    );
  }

  function handleAction(status: "approved" | "rejected" | "suspended") {
    if (!adminUser || !driver) return;
    updateVerification.mutate({ driverId: driver.id, status, notes, reviewerId: adminUser.id });
  }

  return (
    <>
      <AdminTopbar title="Driver Profile" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-2xl font-bold text-white">
                {driver.user?.full_name?.charAt(0) ?? "D"}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">{driver.user?.full_name}</h2>
              <div className="mt-2 flex justify-center gap-2">
                <StatusBadge status={driver.is_verified ? "approved" : "pending"} />
                <StatusBadge status={driver.risk?.tier ?? "normal"} />
              </div>
              <div className="mt-5 space-y-2 text-left text-sm text-neutral-600 dark:text-neutral-400">
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {driver.user?.phone}</p>
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {driver.user?.email}</p>
                <p className="flex items-center gap-2"><Star className="h-3.5 w-3.5" /> {driver.rating} rating · {driver.total_trips} trips</p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader><CardTitle>License & Vehicle</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-neutral-400">License Number</p><p className="font-medium text-neutral-900 dark:text-white">{driver.license_number}</p></div>
                <div><p className="text-neutral-400">License Expiry</p><p className="font-medium text-neutral-900 dark:text-white">{driver.license_expiry}</p></div>
                <div><p className="text-neutral-400">Vehicle</p><p className="font-medium text-neutral-900 dark:text-white">{driver.vehicle_model} ({driver.vehicle_type})</p></div>
                <div><p className="text-neutral-400">Plate Number</p><p className="font-medium text-neutral-900 dark:text-white">{driver.vehicle_plate_number}</p></div>
                <div><p className="text-neutral-400">Capacity</p><p className="font-medium text-neutral-900 dark:text-white">{driver.vehicle_capacity} seats</p></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>KYC Documents</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {driver.documents && driver.documents.length > 0 ? (
                  driver.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between rounded-lg border border-neutral-100 p-3 dark:border-neutral-800">
                      <span className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                        <FileText className="h-4 w-4 text-neutral-400" /> {doc.document_type.replace(/_/g, " ")}
                      </span>
                      <StatusBadge status={doc.status} />
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-neutral-400">No documents uploaded yet.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Verification Decision</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Textarea placeholder="Add review notes (visible in audit log)..." value={notes} onChange={(e) => setNotes(e.target.value)} />
                <div className="flex gap-3">
                  <Button variant="default" className="bg-success-600 hover:bg-success-500" isLoading={updateVerification.isPending} onClick={() => handleAction("approved")}>
                    <ShieldCheck className="h-4 w-4" /> Approve
                  </Button>
                  <Button variant="destructive" isLoading={updateVerification.isPending} onClick={() => handleAction("rejected")}>
                    <ShieldX className="h-4 w-4" /> Reject
                  </Button>
                  <Button variant="outline" className="text-warning-600" isLoading={updateVerification.isPending} onClick={() => handleAction("suspended")}>
                    <ShieldAlert className="h-4 w-4" /> Suspend
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
