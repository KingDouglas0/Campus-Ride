"use client";

import { useState } from "react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { DocumentUploadCard } from "@/components/driver/DocumentUploadCard";
import { useDriverStore } from "@/store/useDriverStore";
import { useUpdateDriverProfile } from "@/hooks/driver/useDriverProfile";
import { useDriverVehicleDocuments } from "@/hooks/driver/useDriverDocuments";

export default function DriverVehiclePage() {
  const { driverProfile } = useDriverStore();
  const { data: documents, isLoading } = useDriverVehicleDocuments(driverProfile?.id);
  const updateProfile = useUpdateDriverProfile();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    vehicle_model: driverProfile?.vehicle_model ?? "",
    vehicle_plate_number: driverProfile?.vehicle_plate_number ?? "",
    vehicle_color: driverProfile?.vehicle_color ?? "",
    vehicle_capacity: driverProfile?.vehicle_capacity ?? 4,
  });

  async function handleSave() {
    if (!driverProfile) return;
    await updateProfile.mutateAsync({ driverId: driverProfile.id, userId: driverProfile.user_id, payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <>
      <DriverTopbar title="Vehicle Management" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <Card>
          <CardHeader><CardTitle>Vehicle Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Model</Label><Input value={form.vehicle_model} onChange={(e) => setForm({ ...form, vehicle_model: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Plate Number</Label><Input value={form.vehicle_plate_number} onChange={(e) => setForm({ ...form, vehicle_plate_number: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Color</Label><Input value={form.vehicle_color} onChange={(e) => setForm({ ...form, vehicle_color: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Capacity</Label><Input type="number" value={form.vehicle_capacity} onChange={(e) => setForm({ ...form, vehicle_capacity: Number(e.target.value) })} /></div>
            </div>
            <Button variant="gradient" isLoading={updateProfile.isPending} onClick={handleSave}>{saved ? "Saved!" : "Save Changes"}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Vehicle Documents</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : (
              <>
                {(documents ?? []).map((doc) => (
                  <DocumentUploadCard key={doc.id} label={doc.document_type.replace(/_/g, " ")} status={doc.status} onUpload={() => {}} />
                ))}
                {(!documents || documents.length === 0) && (
                  <p className="text-sm text-neutral-400">No vehicle documents on file yet. Upload your registration, insurance, and roadworthiness certificates during onboarding or here.</p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
