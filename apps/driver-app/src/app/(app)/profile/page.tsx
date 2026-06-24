"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Save, ShieldAlert, TriangleAlert } from "lucide-react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Textarea } from "@campus-ride/ui";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@campus-ride/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useUpdateDriverProfile } from "@/hooks/driver/useDriverProfile";
import { useReportIncident, useDriverIncidents } from "@/hooks/driver/useDriverIncidents";
import { formatDate } from "@campus-ride/utils";

export default function DriverProfilePage() {
  const { driverUser, driverProfile } = useDriverStore();
  const updateProfile = useUpdateDriverProfile();
  const reportIncident = useReportIncident();
  const { data: incidents } = useDriverIncidents(driverUser?.id);
  const [saved, setSaved] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);

  const [form, setForm] = useState({
    phone: driverUser?.phone ?? "",
    email: driverUser?.email ?? "",
    address: driverProfile?.address ?? "",
    emergency_contact_name: driverProfile?.emergency_contact_name ?? "",
    emergency_contact_phone: driverProfile?.emergency_contact_phone ?? "",
  });

  const [incidentForm, setIncidentForm] = useState({
    category: "accident" as "accident" | "breakdown" | "passenger_issue" | "safety" | "other",
    severity: "medium" as "low" | "medium" | "high" | "critical",
    description: "",
  });

  async function handleSave() {
    if (!driverProfile || !driverUser) return;
    await updateProfile.mutateAsync({ driverId: driverProfile.id, userId: driverUser.id, payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleReportIncident() {
    if (!driverUser || !driverProfile) return;
    await reportIncident.mutateAsync({
      reportedBy: driverUser.id, driverId: driverProfile.id,
      category: incidentForm.category, severity: incidentForm.severity, description: incidentForm.description,
    });
    setIncidentOpen(false);
    setIncidentForm({ category: "accident", severity: "medium", description: "" });
  }

  return (
    <>
      <DriverTopbar title="Profile" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
            <CardDescription>
              Driver ID {driverProfile?.id.slice(0, 8).toUpperCase()} · Joined {driverUser && formatDate(driverUser.created_at)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-500">Verification Status:</span>
              <StatusBadge status={driverProfile?.is_verified ? "approved" : "pending"} />
            </div>
            <div className="space-y-1.5"><Label>Phone Number</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <Button variant="gradient" isLoading={updateProfile.isPending} onClick={handleSave}><Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Changes"}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-warning-500" /> Emergency Contact</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Contact Name</Label><Input value={form.emergency_contact_name} onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Contact Phone</Label><Input value={form.emergency_contact_phone} onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Performance (Read-Only)</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><p className="text-neutral-500">Completed Trips</p><p className="text-xl font-bold text-neutral-900 dark:text-white">{driverProfile?.risk?.completed_trips ?? 0}</p></div>
            <div><p className="text-neutral-500">Cancelled</p><p className="text-xl font-bold text-neutral-900 dark:text-white">{driverProfile?.risk?.cancelled_trips ?? 0}</p></div>
            <div><p className="text-neutral-500">Risk Score</p><p className="text-xl font-bold text-neutral-900 dark:text-white">{driverProfile?.risk?.score?.toFixed(0) ?? 100}</p></div>
            <div><p className="text-neutral-500">Tier</p><div className="mt-1"><StatusBadge status={driverProfile?.risk?.tier ?? "normal"} /></div></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Incident Reports</CardTitle>
              <Dialog open={incidentOpen} onOpenChange={setIncidentOpen}>
                <DialogTrigger asChild><Button size="sm" variant="outline"><TriangleAlert className="h-3.5 w-3.5" /> Report Incident</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Report an Incident</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label>Category</Label>
                      <Select value={incidentForm.category} onValueChange={(v) => setIncidentForm({ ...incidentForm, category: v as any })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="accident">Accident</SelectItem>
                          <SelectItem value="breakdown">Vehicle Breakdown</SelectItem>
                          <SelectItem value="passenger_issue">Passenger Issue</SelectItem>
                          <SelectItem value="safety">Safety Concern</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Severity</Label>
                      <Select value={incidentForm.severity} onValueChange={(v) => setIncidentForm({ ...incidentForm, severity: v as any })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Description</Label>
                      <Textarea value={incidentForm.description} onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })} placeholder="Describe what happened..." />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIncidentOpen(false)}>Cancel</Button>
                    <Button variant="gradient" isLoading={reportIncident.isPending} disabled={!incidentForm.description} onClick={handleReportIncident}>Submit Report</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {incidents && incidents.length > 0 ? (
              incidents.map((inc: any) => (
                <div key={inc.id} className="flex items-center justify-between rounded-lg border border-neutral-100 p-3 text-sm dark:border-neutral-800">
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-white">{inc.incident_number}</p>
                    <p className="text-xs text-neutral-500">{inc.category.replace(/_/g, " ")}</p>
                  </div>
                  <StatusBadge status={inc.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-neutral-400">No incidents reported.</p>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
