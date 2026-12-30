"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/lib/useGuardedRouter";
import { createClient } from "@/lib/supabase/client";
import { queryKeys } from "@/lib/queries/keys";
import { haptic } from "@/lib/haptics";
import styles from "./DeleteTerminButton.module.css";

interface Props {
  terminId: string;
  title: string;
}

// "Termin löschen" with a confirmation sheet. Registrations, waitlist and
// results of the termin go with it (database cascade).
export function DeleteTerminButton({ terminId, title }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from("termine").delete().eq("id", terminId);
    if (err) {
      setBusy(false);
      setError("Termin konnte nicht gelöscht werden. Bitte versuche es erneut.");
      return;
    }
    haptic("light");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.termine }),
      queryClient.invalidateQueries({ queryKey: queryKeys.registrationCounts }),
    ]);
    setOpen(false);
    router.replace("/admin/termine");
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => setOpen(true)}>
        <Trash2 size={17} strokeWidth={2.2} />
        Termin löschen
      </button>
      <BottomSheet open={open} onClose={() => !busy && setOpen(false)} title="Termin löschen?">
        <p className={styles.text}>
          <span className={styles.name}>{title}</span> wird endgültig gelöscht — mit allen Anmeldungen, der Warteliste und den
          Ergebnissen. Das lässt sich nicht rückgängig machen.
        </p>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
            Abbrechen
          </Button>
          <button type="button" className={styles.danger} onClick={remove} disabled={busy}>
            {busy ? "Löscht…" : "Endgültig löschen"}
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
