"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { setAdminMode } from "@/lib/adminMode";
import { useAdminActive, useIsAdminRole } from "@/lib/useAdminActive";

// Keeps admin mode consistent: visiting any /admin page switches it on, and
// the root element carries data-admin so the whole UI can glow pink.
export function AdminModeSync() {
  const pathname = usePathname();
  const isAdmin = useIsAdminRole();
  const active = useAdminActive();

  useEffect(() => {
    if (isAdmin && pathname.startsWith("/admin")) setAdminMode(true);
  }, [isAdmin, pathname]);

  useEffect(() => {
    document.documentElement.dataset.admin = active ? "true" : "false";
    return () => {
      document.documentElement.dataset.admin = "false";
    };
  }, [active]);

  return null;
}
