"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { haptic } from "@/lib/haptics";
import {
  useDeleteDescriptionTemplate,
  useDescriptionTemplates,
  useSaveDescriptionTemplate,
} from "@/lib/queries/useDescriptionTemplates";
import styles from "./DescriptionTemplates.module.css";

interface Props {
  description: string;
  onInsert: (text: string) => void;
}

// Chips with the saved descriptions: tap to insert, "+" to save the current
// text as a new template, × to delete one.
export function DescriptionTemplates({ description, onInsert }: Props) {
  const { data: templates = [], isError } = useDescriptionTemplates();
  const save = useSaveDescriptionTemplate();
  const del = useDeleteDescriptionTemplate();
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const canSave = description.trim().length > 0;

  async function submit() {
    if (!title.trim()) return;
    try {
      await save.mutateAsync({ title, body: description });
      setTitle("");
      setNaming(false);
      setMessage(null);
      haptic("light");
    } catch {
      setMessage(isError ? "Vorlagen sind noch nicht eingerichtet." : "Speichern hat nicht geklappt.");
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>Vorlagen</div>
      <div className={styles.chips}>
        {templates.map((t) => (
          <span key={t.id} className={styles.chip}>
            <button
              type="button"
              className={styles.chipMain}
              onClick={() => {
                haptic("light");
                onInsert(t.body);
              }}
            >
              {t.title}
            </button>
            <button
              type="button"
              className={styles.chipDel}
              aria-label={`Vorlage „${t.title}“ löschen`}
              onClick={() => {
                if (window.confirm(`Vorlage „${t.title}“ löschen?`)) del.mutate(t.id);
              }}
            >
              <X size={12} strokeWidth={2.6} />
            </button>
          </span>
        ))}
        {!naming && (
          <button
            type="button"
            className={styles.add}
            disabled={!canSave}
            onClick={() => setNaming(true)}
            title={canSave ? undefined : "Erst eine Beschreibung schreiben"}
          >
            <Plus size={14} strokeWidth={2.6} /> Aktuellen Text speichern
          </button>
        )}
      </div>
      {templates.length === 0 && !naming && !isError && (
        <div className={styles.hint}>Schreibe eine Beschreibung und speichere sie als Vorlage — beim nächsten Termin reicht ein Tipp.</div>
      )}
      {naming && (
        <div className={styles.nameRow}>
          <input
            className={styles.nameInput}
            autoFocus
            maxLength={60}
            placeholder="Name der Vorlage, z. B. Training Standard"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <button type="button" className={styles.ok} disabled={!title.trim() || save.isPending} onClick={submit}>
            Speichern
          </button>
          <button type="button" className={styles.cancel} onClick={() => setNaming(false)} aria-label="Abbrechen">
            <X size={14} />
          </button>
        </div>
      )}
      {message && <div className={styles.error}>{message}</div>}
    </div>
  );
}
