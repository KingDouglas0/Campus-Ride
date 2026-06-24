import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppUser } from "@campus-ride/types";
import type { AdminRole } from "@campus-ride/types/admin";

// Centralized permission matrix — extend as new modules are added.
const PERMISSIONS: Record<string, AdminRole[]> = {
  "dashboard.view": ["admin", "super_admin", "operations_manager", "finance_manager", "support_agent"],
  "drivers.manage": ["admin", "super_admin", "operations_manager"],
  "vehicles.manage": ["admin", "super_admin", "operations_manager"],
  "routes.manage": ["admin", "super_admin", "operations_manager"],
  "trips.manage": ["admin", "super_admin", "operations_manager"],
  "bookings.manage": ["admin", "super_admin", "operations_manager", "support_agent"],
  "payments.view": ["admin", "super_admin", "finance_manager"],
  "escrow.manage": ["admin", "super_admin", "finance_manager"],
  "payouts.manage": ["admin", "super_admin", "finance_manager"],
  "support.manage": ["admin", "super_admin", "support_agent"],
  "incidents.manage": ["admin", "super_admin", "operations_manager", "support_agent"],
  "notifications.send": ["admin", "super_admin", "operations_manager"],
  "reports.view": ["admin", "super_admin", "operations_manager", "finance_manager"],
  "audit.view": ["admin", "super_admin"],
};

interface AdminState {
  adminUser: AppUser | null;
  isLoading: boolean;
  theme: "light" | "dark";
  setAdminUser: (u: AppUser | null) => void;
  setLoading: (l: boolean) => void;
  toggleTheme: () => void;
  can: (permission: keyof typeof PERMISSIONS) => boolean;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      adminUser: null,
      isLoading: true,
      theme: "light",
      setAdminUser: (adminUser) => set({ adminUser }),
      setLoading: (isLoading) => set({ isLoading }),
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        document.documentElement.classList.toggle("dark", next === "dark");
        set({ theme: next });
      },
      can: (permission) => {
        const role = get().adminUser?.role as AdminRole | undefined;
        if (!role) return false;
        return PERMISSIONS[permission]?.includes(role) ?? false;
      },
    }),
    { name: "campus-ride-admin-theme", partialize: (state) => ({ theme: state.theme }) },
  ),
);
