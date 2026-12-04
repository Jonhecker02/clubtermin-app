"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { haptic } from "@/lib/haptics";
import styles from "./Tabs.module.css";

export interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  size?: "sm" | "md";
  onDark?: boolean;
  // Never shorten labels: when they don't all fit, the row scrolls sideways
  // instead (and keeps the active tab in view).
  scrollable?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function Tabs({ items, value, onChange, size = "md", onDark = false, scrollable = false, className, style }: TabsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Position of the sliding pill behind the active tab. Not animated on the
  // very first measurement so it doesn't fly in from the corner.
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const active = track.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!active) return setPill(null);
      setPill((p) => (p && p.x === active.offsetLeft && p.w === active.offsetWidth ? p : { x: active.offsetLeft, w: active.offsetWidth }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [value, items.length, size]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!scrollable) return;
    const track = trackRef.current;
    const active = track?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!track || !active) return;
    track.scrollLeft = active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
  }, [scrollable, value, items.length]);

  return (
    <div
      ref={trackRef}
      className={[styles.track, styles[size], onDark ? styles.trackOnDark : "", scrollable ? styles.trackScroll : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      role="tablist"
    >
      {pill && (
        <span
          aria-hidden
          className={[styles.pill, ready ? styles.pillAnimated : ""].filter(Boolean).join(" ")}
          style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
        />
      )}
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (!active) haptic("light");
              onChange(item.id);
            }}
            className={[styles.item, styles[size], onDark && !active ? styles.itemOnDark : "", active ? styles.itemActive : ""]
              .filter(Boolean)
              .join(" ")}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
