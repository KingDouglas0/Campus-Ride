import { create } from "zustand";
import type { AppUser, StudentProfile } from "@campus-ride/types";

interface AuthState {
  user: AppUser | null;
  profile: StudentProfile | null;
  isLoading: boolean;
  setUser: (user: AppUser | null) => void;
  setProfile: (profile: StudentProfile | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ user: null, profile: null, isLoading: false }),
}));
