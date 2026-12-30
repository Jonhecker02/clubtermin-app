"use client";

import { useId, useState } from "react";
import { Clock } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Wheel, Wheels } from "./Wheel";
import inputStyles from "./Input.module.css";
import styles from "./TimeField.module.css";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const QUARTERS = ["00", "15", "30", "45"];

interface TimeFieldProps {
  label: string;
  // "HH:MM" or "" when not set yet.
  value: string;
  onChange: (value: string) => void;
  helper?: string;
}

// Time picker in 15-minute steps with iOS-style spinning wheels
// (hour + quarter) in a bottom sheet.
export function TimeField({ label, value, onChange, helper }: TimeFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [h, setH] = useState("18");
  const [m, setM] = useState("00");

  const [vh = "", vm = ""] = value ? value.split(":") : [];
  // An existing time off the 15-minute grid stays selectable until changed.
  const minutes = vm && !QUARTERS.includes(vm) ? [...QUARTERS, vm].sort() : QUARTERS;

  function openSheet() {
    setH(vh || "18");
    setM(vm || "00");
    setOpen(true);
  }

  return (
    <div className={inputStyles.field}>
      <label className={inputStyles.label} htmlFor={id}>
        {label}
      </label>
      <button id={id} type="button" className={`${inputStyles.input} ${styles.trigger}`} onClick={openSheet}>
        {value ? <span>{value}</span> : <span className={styles.placeholder}>–</span>}
        <Clock size={16} strokeWidth={2.2} color="var(--tp-pink-deep)" />
      </button>
      {helper && <span className={inputStyles.helper}>{helper}</span>}
      <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
        <Wheels
          separator=":"
          left={<Wheel options={HOURS} value={h} onChange={setH} label="Stunde" />}
          right={<Wheel options={minutes} value={m} onChange={setM} label="Minuten" />}
        />
        <Button
          variant="accent"
          full
          onClick={() => {
            onChange(`${h}:${m}`);
            setOpen(false);
          }}
        >
          Übernehmen
        </Button>
      </BottomSheet>
    </div>
  );
}
