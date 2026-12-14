"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { haptic } from "@/lib/haptics";
import inputStyles from "./Input.module.css";
import styles from "./TimeField.module.css";

const ROW = 44;
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const QUARTERS = ["00", "15", "30", "45"];

interface TimeFieldProps {
  label: string;
  // "HH:MM" or "" when not set yet.
  value: string;
  onChange: (value: string) => void;
}

function Wheel({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const last = useRef(value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = Math.max(0, options.indexOf(value)) * ROW;
    // Only position once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onScroll() {
    const el = ref.current;
    if (!el) return;
    const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
    const v = options[i];
    if (v !== last.current) {
      last.current = v;
      haptic("light");
      onChange(v);
    }
  }

  return (
    <div ref={ref} className={styles.wheel} onScroll={onScroll} role="listbox" aria-label={label}>
      {options.map((o) => (
        <div
          key={o}
          role="option"
          aria-selected={o === value}
          className={[styles.opt, o === value ? styles.optOn : ""].join(" ")}
          onClick={() => {
            const el = ref.current;
            if (el) el.scrollTo({ top: options.indexOf(o) * ROW, behavior: "smooth" });
          }}
        >
          {o}
        </div>
      ))}
    </div>
  );
}

// Time picker in 15-minute steps with iOS-style spinning wheels
// (hour + quarter) in a bottom sheet.
export function TimeField({ label, value, onChange }: TimeFieldProps) {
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
      <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
        <div className={styles.wheels}>
          <div className={styles.lens} aria-hidden="true" />
          <Wheel options={HOURS} value={h} onChange={setH} label="Stunde" />
          <span className={styles.colon} aria-hidden="true">
            :
          </span>
          <Wheel options={minutes} value={m} onChange={setM} label="Minuten" />
        </div>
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
