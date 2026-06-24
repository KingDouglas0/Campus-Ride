"use client";
import { useMutation } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { OnboardingDraft } from "@campus-ride/types/driver";

// Submits the full onboarding draft: updates the driver row (created at
// registration with placeholder values) with real personal + vehicle details,
// and leaves is_verified = false until Admin reviews it.
export function useSubmitOnboarding() {
  return useMutation({
    mutationFn: async ({ userId, driverId, draft }: { userId: string; driverId: string; draft: OnboardingDraft }) => {
      const supabase = createClient();

      if (draft.personal) {
        await supabase.from("users").update({ full_name: draft.personal.fullName, phone: draft.personal.phone }).eq("id", userId);
        await supabase.from("drivers").update({ date_of_birth: draft.personal.dateOfBirth }).eq("id", driverId);
      }

      if (draft.vehicle) {
        await supabase.from("drivers").update({
          vehicle_plate_number: draft.vehicle.plateNumber,
          vehicle_model: draft.vehicle.model,
          vehicle_year: draft.vehicle.year,
          vehicle_capacity: draft.vehicle.capacity,
          vehicle_color: draft.vehicle.color,
          vehicle_type: draft.vehicle.vehicleType,
        }).eq("id", driverId);
      }

      await supabase.from("driver_verifications").insert({ driver_id: driverId, status: "pending", notes: "Submitted via onboarding flow" });
    },
  });
}
