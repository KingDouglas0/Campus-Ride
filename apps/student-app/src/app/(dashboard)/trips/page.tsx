"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, MapPin, Calendar, Users, ArrowRight, Bus } from "lucide-react";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useTrips } from "@/hooks/useTrips";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";
import type { TripSearchFilters } from "@campus-ride/types";

export default function TripSearchPage() {
  const [filters, setFilters] = useState<TripSearchFilters>({});
  const { data: trips, isLoading } = useTrips(filters);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Find a Trip</h1>
        <p className="mt-1 text-sm text-neutral-500">Search scheduled trips by route, date, and seat availability.</p>
      </div>

      <Card>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5 lg:col-span-1">
            <Label>Origin Campus</Label>
            <Input placeholder="e.g. ABUAD" onChange={(e) => setFilters((f) => ({ ...f, originCampus: e.target.value || undefined }))} />
          </div>
          <div className="space-y-1.5 lg:col-span-1">
            <Label>Destination</Label>
            <Input placeholder="e.g. Lagos" onChange={(e) => setFilters((f) => ({ ...f, destinationCity: e.target.value || undefined }))} />
          </div>
          <div className="space-y-1.5 lg:col-span-1">
            <Label>Travel Date</Label>
            <Input type="date" onChange={(e) => setFilters((f) => ({ ...f, travelDate: e.target.value || undefined }))} />
          </div>
          <div className="space-y-1.5 lg:col-span-1">
            <Label>Seats Needed</Label>
            <Input type="number" min={1} placeholder="1" onChange={(e) => setFilters((f) => ({ ...f, minSeats: e.target.value ? Number(e.target.value) : undefined }))} />
          </div>
          <div className="flex items-end lg:col-span-1">
            <Button variant="gradient" className="w-full"><Search className="h-4 w-4" /> Search</Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading ? (
          [1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)
        ) : trips && trips.length > 0 ? (
          trips.map((trip, i) => (
            <motion.div key={trip.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="transition-all hover:shadow-elevated">
                <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-lg font-semibold text-neutral-900">
                      {trip.route?.origin_campus} <ArrowRight className="h-4 w-4 text-neutral-300" /> {trip.route?.destination_city}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
                      <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(trip.departure_date)}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {formatTime(trip.departure_time)}</span>
                      <span className="flex items-center gap-1.5"><Bus className="h-3.5 w-3.5" /> {trip.vehicle_type.replace("_", " ")}</span>
                      <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {trip.available_seats} seats left</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                    <p className="text-xl font-bold text-neutral-900">{formatNaira(trip.price)}</p>
                    <Button variant="gradient" asChild>
                      <Link href={`/trips/${trip.id}`}>View Trip</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <Card><CardContent className="p-12 text-center text-sm text-neutral-500">No trips found for these filters. Try a different search.</CardContent></Card>
        )}
      </div>
    </div>
  );
}
