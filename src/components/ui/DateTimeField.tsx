"use client";

import { useState } from "react";
import { Input } from "./Input";
import { TimeField } from "./TimeField";

interface DateTimeFieldProps {
  label: string;
  // "YYYY-MM-DDTHH:MM" or "" when not set.
  value: string;
  onChange: (value: string) => void;
  helper?: string;
}

// Date (native picker) plus our time wheel instead of iOS' datetime-local.
export function DateTimeField({ label, value, onChange, helper }: DateTimeFieldProps) {
  const [d = "", t = ""] = value ? value.split("T") : [];
  // A time picked before the date is kept here until the date arrives.
  const [pendingTime, setPendingTime] = useState("");
  const time = t.slice(0, 5) || pendingTime;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1.3, minWidth: 0 }}>
          <Input
            label={label}
            type="date"
            value={d}
            onChange={(e) => {
              const nd = e.target.value;
              onChange(nd ? `${nd}T${time || "00:00"}` : "");
            }}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <TimeField
            label="Uhrzeit"
            value={time}
            onChange={(nt) => {
              if (d) onChange(`${d}T${nt}`);
              else setPendingTime(nt);
            }}
          />
        </div>
      </div>
      {helper && <span style={{ fontSize: 12.5, color: "var(--color-ink-muted)" }}>{helper}</span>}
    </div>
  );
}
