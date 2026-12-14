"use client";

import { useProfile } from "@/lib/queries/useProfile";
import { useAdminMode } from "@/lib/adminMode";

// Admin mode only counts for users who actually have an admin-type role.
export function useIsAdminRole(): boolean {
  const { data: profile } = useProfile();
  return profile?.role === "owner" || profile?.role === "trainer" || profile?.role === "captain";
}

export function useAdminActive(): boolean {
  const mode = useAdminMode();
  return useIsAdminRole() && mode;
}
