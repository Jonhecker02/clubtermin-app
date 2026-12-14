"use client";

import { useId } from "react";
import styles from "./Input.module.css";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const QUARTERS = ["00", "15", "30", "45"];

interface TimeFieldProps {
  label: string;
  // "HH:MM" or "" when not set yet.
  value: string;
  onChange: (value: string) => void;
}

// Time picker in 15-minute steps: hour + quarter instead of the native
// minute wheel (60 positions to scroll through).
export function TimeField({ label, value, onChange }: TimeFieldProps) {
  const id = useId();
  const [h = "", m = ""] = value ? value.split(":") : [];
  // An existing time off the 15-minute grid stays selectable until changed.
  const minutes = m && !QUARTERS.includes(m) ? [...QUARTERS, m].sort() : QUARTERS;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={`${id}-h`}>
        {label}
      </label>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <select
          id={`${id}-h`}
          className={styles.input}
          value={h}
          onChange={(e) => (e.target.value ? onChange(`${e.target.value}:${m || "00"}`) : onChange(""))}
          aria-label={`${label} Stunde`}
        >
          <option value="">–</option>
          {HOURS.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        <span aria-hidden="true">:</span>
        <select
          className={styles.input}
          value={m}
          disabled={!h}
          onChange={(e) => onChange(`${h}:${e.target.value}`)}
          aria-label={`${label} Minuten`}
        >
          {!h && <option value="">–</option>}
          {minutes.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
