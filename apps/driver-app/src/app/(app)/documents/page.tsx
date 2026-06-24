"use client";

import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { DocumentUploadCard } from "@/components/driver/DocumentUploadCard";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useDriverDocuments, useDriverVehicleDocuments, useUploadDriverDocument } from "@/hooks/driver/useDriverDocuments";
import type { DriverDocType } from "@campus-ride/types/driver";

const personalDocs: { type: DriverDocType; label: string }[] = [
  { type: "drivers_license", label: "Driver's License" },
  { type: "nin", label: "National ID (NIN)" },
  { type: "passport_photo", label: "Passport Photograph" },
];

export default function DriverDocumentsPage() {
  const { driverProfile } = useDriverStore();
  const { data: docs, isLoading } = useDriverDocuments(driverProfile?.id);
  const { data: vehicleDocs, isLoading: vehicleLoading } = useDriverVehicleDocuments(driverProfile?.id);
  const uploadDoc = useUploadDriverDocument();

  function statusFor(type: DriverDocType) {
    return docs?.find((d) => d.document_type === type)?.status;
  }

  return (
    <>
      <DriverTopbar title="Documents" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <Card>
          <CardHeader><CardTitle>Identity Documents</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : (
              personalDocs.map((doc) => (
                <DocumentUploadCard
                  key={doc.type}
                  label={doc.label}
                  status={statusFor(doc.type)}
                  isUploading={uploadDoc.isPending}
                  onUpload={(file) => driverProfile && uploadDoc.mutate({ driverId: driverProfile.id, documentType: doc.type, file })}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Vehicle Documents</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {vehicleLoading ? (
              [1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : vehicleDocs && vehicleDocs.length > 0 ? (
              vehicleDocs.map((doc) => (
                <DocumentUploadCard key={doc.id} label={doc.document_type.replace(/_/g, " ")} status={doc.status} onUpload={() => {}} />
              ))
            ) : (
              <p className="text-sm text-neutral-400">No vehicle documents uploaded yet. Manage these from the Vehicle page.</p>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
