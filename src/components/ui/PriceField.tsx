"use client";

import { useId, useState } from "react";
import { Euro } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Wheel, Wheels } from "./Wheel";
import inputStyles from "./Input.module.css";
import styles from "./TimeField.module.css";

const EUROS = Array.from({ length: 100 }, (_, i) => String(i));
const CENTS = ["00", "25", "50", "75"];

interface PriceFieldProps {
  label: string;
  // Price as a plain number string ("12.5") or "" for free / not set.
  value: string;
  onChange: (value: string) => void;
}

function split(value: string): { e: string; c: string } {
  const n = Number(value);
  if (!value.trim() || Number.isNaN(n)) return { e: "0", c: "00" };
  const cents = Math.round(n * 100);
  return { e: String(Math.floor(cents / 100)), c: String(cents % 100).padStart(2, "0") };
}

function format(value: string): string {
  if (!value.trim() || Number.isNaN(Number(value))) return "";
  const { e, c } = split(value);
  return c === "00" ? `${e} €` : `${e},${c} €`;
}

// Price chosen on spinning wheels (euros + cents) instead of typing a number.
export function PriceField({ label, value, onChange }: PriceFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [e, setE] = useState("0");
  const [c, setC] = useState("00");

  const cur = split(value);
  // Existing values beyond the wheel's range / grid stay selectable.
  const euros = EUROS.includes(cur.e) ? EUROS : [...EUROS, cur.e].sort((a, b) => Number(a) - Number(b));
  const cents = CENTS.includes(cur.c) ? CENTS : [...CENTS, cur.c].sort();

  function openSheet() {
    setE(cur.e);
    setC(cur.c);
    setOpen(true);
  }

  function commit(free: boolean) {
    const n = Number(e) + Number(c) / 100;
    onChange(free || n === 0 ? "" : String(n));
    setOpen(false);
  }

  const shown = format(value);

  return (
    <div className={inputStyles.field}>
      <label className={inputStyles.label} htmlFor={id}>
        {label}
      </label>
      <button id={id} type="button" className={`${inputStyles.input} ${styles.trigger}`} onClick={openSheet}>
        {shown ? <span>{shown}</span> : <span className={styles.placeholder}>Kostenlos</span>}
        <Euro size={16} strokeWidth={2.2} color="var(--tp-pink-deep)" />
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
        <Wheels
          separator=","
          left={<Wheel options={euros} value={e} onChange={setE} label="Euro" />}
          right={<Wheel options={cents} value={c} onChange={setC} label="Cent" />}
        />
        <div style={{ display: "flex", gap: 10, paddingBottom: 8 }}>
          <Button variant="outline" onClick={() => commit(true)}>
            Kostenlos
          </Button>
          <Button variant="accent" full onClick={() => commit(false)}>
            Übernehmen
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
