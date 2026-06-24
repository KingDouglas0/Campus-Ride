// ============================================================================
// CAMPUS RIDE — SHARED AUTH HOOKS
// Centralized authentication logic to avoid duplication across apps
// ============================================================================

"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "../supabase/client";
import type { AppUser } from "@campus-ride/types";

interface AuthState {
  user: AppUser | null;
  isLoading: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  });

  const refreshUser = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const supabase = createClient();
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError || !authUser) {
        setState({ user: null, isLoading: false, error: authError?.message ?? "Not authenticated" });
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (profileError || !profile) {
        setState({ user: null, isLoading: false, error: profileError?.message ?? "Profile not found" });
        return;
      }

      setState({ user: profile, isLoading: false, error: null });
    } catch (err) {
      setState({ user: null, isLoading: false, error: (err as Error).message });
    }
  }, []);

  useEffect(() => {
    refreshUser();

    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      refreshUser();
    });

    return () => subscription.unsubscribe();
  }, [refreshUser]);

  return { ...state, refreshUser };
}

export function useRequireAuth(allowedRoles?: string[]) {
  const { user, isLoading, error, refreshUser } = useAuth();

  const hasAccess = allowedRoles ? allowedRoles.includes(user?.role ?? "") : !!user;

  return {
    user,
    isLoading,
    error,
    hasAccess,
    refreshUser,
  };
}