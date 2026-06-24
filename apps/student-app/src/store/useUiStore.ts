import { create } from "zustand";

interface UiState {
  mobileMenuOpen: boolean;
  notificationsPanelOpen: boolean;
  toggleMobileMenu: () => void;
  setMobileMenu: (open: boolean) => void;
  toggleNotificationsPanel: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  mobileMenuOpen: false,
  notificationsPanelOpen: false,
  toggleMobileMenu: () => set({ mobileMenuOpen: !get().mobileMenuOpen }),
  setMobileMenu: (open) => set({ mobileMenuOpen: open }),
  toggleNotificationsPanel: () => set({ notificationsPanelOpen: !get().notificationsPanelOpen }),
}));
