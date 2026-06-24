"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@campus-ride/ui";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@campus-ride/ui";
import { useAdminRoutes } from "@/hooks/admin/useAdminRoutes";
import { usePickupPointsForRoute } from "@/hooks/admin/useAdminPickupPoints";
import { useCreateTrip } from "@/hooks/admin/useAdminTrips";
import type { VehicleType } from "@campus-ride/types";

const vehicleTypes: VehicleType[] = ["sienna", "hiace_bus", "coaster_bus", "sedan", "suv"];
const capacityByVehicle: Record<VehicleType, number> = {
  sienna: 6, hiace_bus: 14, coaster_bus: 18, sedan: 4, suv: 6,
};

export function CreateTripDialog() {
  const [open, setOpen] = useState(false);
  const { data: routes } = useAdminRoutes();
  const createTrip = useCreateTrip();

  const [routeId, setRouteId] = useState<string>("");
  const { data: pickupPoints } = usePickupPointsForRoute(routeId || undefined);
  const pickup = pickupPoints?.find((p) => p.point_type === "pickup");
  const dropoff = pickupPoints?.find((p) => p.point_type === "dropoff");

  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("07:00");
  const [price, setPrice] = useState<number>(0);
  const [vehicleType, setVehicleType] = useState<VehicleType>("hiace_bus");

  const selectedRoute = routes?.find((r) => r.id === routeId);
  const canSubmit = routeId && pickup && dropoff && departureDate && departureTime && price > 0;

  async function handleCreate() {
    if (!canSubmit || !pickup || !dropoff) return;
    const totalSeats = capacityByVehicle[vehicleType];
    await createTrip.mutateAsync({
      route_id: routeId,
      pickup_point_id: pickup.id,
      dropoff_point_id: dropoff.id,
      departure_date: departureDate,
      departure_time: departureTime,
      price,
      total_seats: totalSeats,
      available_seats: totalSeats,
      vehicle_type: vehicleType,
      status: "scheduled",
    } as any);
    setOpen(false);
    setRouteId(""); setDepartureDate(""); setPrice(0);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="gradient"><Plus className="h-4 w-4" /> Create Trip</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Trip</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Route</Label>
            <Select value={routeId} onValueChange={setRouteId}>
              <SelectTrigger><SelectValue placeholder="Select a route" /></SelectTrigger>
              <SelectContent>
                {(routes ?? []).map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.origin_campus} → {r.destination_city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {routeId && (!pickup || !dropoff) && (
              <p className="text-xs text-warning-600">
                This route has no pickup/dropoff points yet. Add them in Supabase (`pickup_points` table) before creating a trip on it.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Departure Date</Label>
              <Input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Departure Time</Label>
              <Input type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Price (₦)</Label>
              <Input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Vehicle Type</Label>
              <Select value={vehicleType} onValueChange={(v) => setVehicleType(v as VehicleType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {vehicleTypes.map((v) => (
                    <SelectItem key={v} value={v}>{v.replace("_", " ")} ({capacityByVehicle[v]} seats)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedRoute && (
            <p className="text-xs text-neutral-400">
              Suggested base price for this route: ₦{selectedRoute.base_price.toLocaleString()}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="gradient" disabled={!canSubmit} isLoading={createTrip.isPending} onClick={handleCreate}>
            Create Trip
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
