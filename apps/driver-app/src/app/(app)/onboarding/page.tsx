"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { OnboardingStepper } from "@/components/driver/OnboardingStepper";
import { DocumentUploadCard } from "@/components/driver/DocumentUploadCard";
import { Card, CardContent } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useUploadDriverDocument } from "@/hooks/driver/useDriverDocuments";
import { useSubmitOnboarding } from "@/hooks/driver/useDriverOnboarding";
import type { VehicleType } from "@campus-ride/types";
import type { DriverDocType } from "@campus-ride/types/driver";

const requiredDocs: { type: DriverDocType; label: string }[] = [
  { type: "drivers_license", label: "Driver's License" },
  { type: "nin", label: "National ID (NIN)" },
  { type: "passport_photo", label: "Passport Photograph" },
];

export default function DriverOnboardingPage() {
  const router = useRouter();
  const { driverUser, driverProfile, onboarding, setOnboardingStep, setOnboardingPersonal, setOnboardingVehicle, addUploadedDoc, resetOnboarding } = useDriverStore();
  const uploadDoc = useUploadDriverDocument();
  const submitOnboarding = useSubmitOnboarding();
  const [done, setDone] = useState(false);

  const [personal, setPersonal] = useState({
    fullName: driverUser?.full_name ?? "", dateOfBirth: "", phone: driverUser?.phone ?? "", email: driverUser?.email ?? "",
  });
  const [vehicle, setVehicle] = useState({ plateNumber: "", model: "", year: new Date().getFullYear(), capacity: 4, color: "", vehicleType: "sienna" as VehicleType });

  function handleUpload(docType: DriverDocType, file: File) {
    if (!driverProfile) return;
    uploadDoc.mutate({ driverId: driverProfile.id, documentType: docType, file }, { onSuccess: () => addUploadedDoc(docType) });
  }

  async function handleFinalSubmit() {
    if (!driverUser || !driverProfile) return;
    setOnboardingPersonal(personal);
    setOnboardingVehicle(vehicle);
    await submitOnboarding.mutateAsync({
      userId: driverUser.id, driverId: driverProfile.id,
      draft: { ...onboarding, personal, vehicle },
    });
    setDone(true);
    resetOnboarding();
  }

  if (done) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-50 px-6 text-center dark:bg-neutral-950">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success-50">
          <CheckCircle2 className="h-8 w-8 text-success-500" />
        </div>
        <h1 className="text-xl font-bold text-neutral-900 dark:text-white">Submitted for Review</h1>
        <p className="max-w-sm text-sm text-neutral-500">
          Your onboarding details are in. Admin will review your documents and vehicle information — you&apos;ll be notified once approved.
        </p>
        <Button variant="gradient" onClick={() => router.push("/")}>Go to Dashboard</Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      {onboarding.step > 1 && (
        <button onClick={() => setOnboardingStep(onboarding.step - 1)} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-neutral-500">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      )}
      <OnboardingStepper currentStep={onboarding.step} />

      {onboarding.step === 1 && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Personal Information</h2>
            <div className="space-y-1.5"><Label>Full Name</Label><Input value={personal.fullName} onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Date of Birth</Label><Input type="date" value={personal.dateOfBirth} onChange={(e) => setPersonal({ ...personal, dateOfBirth: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Phone</Label><Input value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Email</Label><Input value={personal.email} disabled /></div>
            <Button variant="gradient" className="w-full" onClick={() => setOnboardingStep(2)}>Continue</Button>
          </CardContent>
        </Card>
      )}

      {onboarding.step === 2 && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Identity Verification</h2>
            <p className="text-sm text-neutral-500">Upload clear photos or scans of the following documents.</p>
            <div className="space-y-3">
              {requiredDocs.map((doc) => (
                <DocumentUploadCard
                  key={doc.type}
                  label={doc.label}
                  status={onboarding.documentsUploaded.includes(doc.type) ? "pending" : undefined}
                  isUploading={uploadDoc.isPending}
                  onUpload={(file) => handleUpload(doc.type, file)}
                />
              ))}
            </div>
            <Button variant="gradient" className="w-full" disabled={onboarding.documentsUploaded.length < requiredDocs.length} onClick={() => setOnboardingStep(3)}>
              Continue
            </Button>
          </CardContent>
        </Card>
      )}

      {onboarding.step === 3 && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Vehicle Registration</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Plate Number</Label><Input value={vehicle.plateNumber} onChange={(e) => setVehicle({ ...vehicle, plateNumber: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Model</Label><Input value={vehicle.model} onChange={(e) => setVehicle({ ...vehicle, model: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Year</Label><Input type="number" value={vehicle.year} onChange={(e) => setVehicle({ ...vehicle, year: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Capacity</Label><Input type="number" value={vehicle.capacity} onChange={(e) => setVehicle({ ...vehicle, capacity: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Color</Label><Input value={vehicle.color} onChange={(e) => setVehicle({ ...vehicle, color: e.target.value })} /></div>
              <div className="space-y-1.5">
                <Label>Vehicle Type</Label>
                <Select value={vehicle.vehicleType} onValueChange={(v) => setVehicle({ ...vehicle, vehicleType: v as VehicleType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["sienna", "hiace_bus", "coaster_bus", "sedan", "suv"].map((v) => <SelectItem key={v} value={v}>{v.replace("_", " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-3 border-t border-neutral-100 pt-4 dark:border-neutral-800">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Vehicle Documents</p>
              <DocumentUploadCard label="Vehicle Registration" isUploading={uploadDoc.isPending} onUpload={() => {}} />
              <DocumentUploadCard label="Insurance Certificate" isUploading={uploadDoc.isPending} onUpload={() => {}} />
              <DocumentUploadCard label="Vehicle Photos" isUploading={uploadDoc.isPending} onUpload={() => {}} />
            </div>
            <Button variant="gradient" className="w-full" disabled={!vehicle.plateNumber || !vehicle.model} onClick={() => setOnboardingStep(4)}>
              Continue
            </Button>
          </CardContent>
        </Card>
      )}

      {onboarding.step === 4 && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Review & Submit</h2>
            <div className="space-y-2 rounded-xl bg-neutral-50 p-4 text-sm dark:bg-neutral-900">
              <div className="flex justify-between"><span className="text-neutral-500">Name</span><span className="font-medium text-neutral-900 dark:text-white">{personal.fullName}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Phone</span><span className="font-medium text-neutral-900 dark:text-white">{personal.phone}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Vehicle</span><span className="font-medium text-neutral-900 dark:text-white">{vehicle.model} ({vehicle.plateNumber})</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Documents</span><span className="font-medium text-neutral-900 dark:text-white">{onboarding.documentsUploaded.length} of {requiredDocs.length} uploaded</span></div>
            </div>
            <p className="text-xs text-neutral-400">
              By submitting, your profile moves to <strong>Pending Admin Approval</strong>. You won&apos;t be assigned trips until approved.
            </p>
            <Button variant="gradient" className="w-full" isLoading={submitOnboarding.isPending} onClick={handleFinalSubmit}>
              Submit for Review
            </Button>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
