import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BookingDraft } from "@campus-ride/types";

interface BookingState {
  draft: BookingDraft;
  currentStep: number;
  setTrip: (tripId: string) => void;
  setSeat: (seatNumber: string) => void;
  setPassenger: (passenger: BookingDraft["passenger"]) => void;
  setPaystackReference: (ref: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  reset: () => void;
}

const initialDraft: BookingDraft = {
  tripId: null,
  seatNumber: null,
  passenger: null,
  paystackReference: null,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      draft: initialDraft,
      currentStep: 1,
      setTrip: (tripId) => set({ draft: { ...get().draft, tripId } }),
      setSeat: (seatNumber) => set({ draft: { ...get().draft, seatNumber } }),
      setPassenger: (passenger) => set({ draft: { ...get().draft, passenger } }),
      setPaystackReference: (paystackReference) =>
        set({ draft: { ...get().draft, paystackReference } }),
      nextStep: () => set({ currentStep: Math.min(get().currentStep + 1, 5) }),
      prevStep: () => set({ currentStep: Math.max(get().currentStep - 1, 1) }),
      goToStep: (step) => set({ currentStep: step }),
      reset: () => set({ draft: initialDraft, currentStep: 1 }),
    }),
    { name: "campus-ride-booking-draft" },
  ),
);
