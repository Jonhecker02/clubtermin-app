"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "@/lib/useGuardedRouter";
import { Switch } from "@/components/ui/Switch";
import { setAdminMode, useAdminMode } from "@/lib/adminMode";
import { useIsAdminRole } from "@/lib/useAdminActive";

// The one place to turn admin mode on/off — shown on every top-level screen
// for admin roles, not only on "Termine".
export function AdminModeSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const on = useAdminMode();
  const isAdmin = useIsAdminRole();
  if (!isAdmin) return null;

  return (
    <Switch
      checked={on}
      label="Admin"
      onDark
      onChange={(next) => {
        setAdminMode(next);
        if (next && pathname === "/termine") router.push("/admin/termine");
        if (!next && pathname.startsWith("/admin")) router.push("/termine");
      }}
    />
  );
}
