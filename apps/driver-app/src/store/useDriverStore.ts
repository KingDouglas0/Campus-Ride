import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppUser } from "@campus-ride/types";
import type { DriverProfile, OnboardingDraft } from "@campus-ride/types/driver";

interface DriverState {
  driverUser: AppUser | null;
  driverProfile: DriverProfile | null;
  isLoading: boolean;
  theme: "light" | "dark";
  onboarding: OnboardingDraft;
  setDriverUser: (u: AppUser | null) => void;
  setDriverProfile: (p: DriverProfile | null) => void;
  setLoading: (l: boolean) => void;
  toggleTheme: () => void;
  setOnboardingStep: (step: number) => void;
  setOnboardingPersonal: (p: OnboardingDraft["personal"]) => void;
  setOnboardingVehicle: (v: OnboardingDraft["vehicle"]) => void;
  addUploadedDoc: (docType: OnboardingDraft["documentsUploaded"][number]) => void;
  resetOnboarding: () => void;
}

const initialOnboarding: OnboardingDraft = { step: 1, personal: null, vehicle: null, documentsUploaded: [] };

export const useDriverStore = create<DriverState>()(
  persist(
    (set, get) => ({
      driverUser: null,
      driverProfile: null,
      isLoading: true,
      theme: "light",
      onboarding: initialOnboarding,
      setDriverUser: (driverUser) => set({ driverUser }),
      setDriverProfile: (driverProfile) => set({ driverProfile }),
      setLoading: (isLoading) => set({ isLoading }),
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        document.documentElement.classList.toggle("dark", next === "dark");
        set({ theme: next });
      },
      setOnboardingStep: (step) => set({ onboarding: { ...get().onboarding, step } }),
      setOnboardingPersonal: (personal) => set({ onboarding: { ...get().onboarding, personal } }),
      setOnboardingVehicle: (vehicle) => set({ onboarding: { ...get().onboarding, vehicle } }),
      addUploadedDoc: (docType) => {
        const current = get().onboarding.documentsUploaded;
        if (current.includes(docType)) return;
        set({ onboarding: { ...get().onboarding, documentsUploaded: [...current, docType] } });
      },
      resetOnboarding: () => set({ onboarding: initialOnboarding }),
    }),
    { name: "campus-ride-driver", partialize: (s) => ({ theme: s.theme, onboarding: s.onboarding }) },
  ),
);
