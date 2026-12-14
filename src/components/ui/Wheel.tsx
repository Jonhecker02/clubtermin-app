"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { haptic } from "@/lib/haptics";
import styles from "./Wheel.module.css";

const ROW = 44;

export function Wheel({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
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


// Two wheels side by side with the selection lens behind them.
export function Wheels({ left, right, separator }: { left: React.ReactNode; right: React.ReactNode; separator: string }) {
  return (
    <div className={styles.wheels}>
      <div className={styles.lens} aria-hidden="true" />
      {left}
      <span className={styles.colon} aria-hidden="true">
        {separator}
      </span>
      {right}
    </div>
  );
}
