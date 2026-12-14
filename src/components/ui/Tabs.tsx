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
  // Wraps onto several rows so every label is visible at once (no scrolling).
  wrap?: boolean;
  className?: string;
  // Same key on every page that shows this bar → the pill glides across navigations.
  glideKey?: string;
  style?: React.CSSProperties;
}

// Last pill position per tab bar. Admin pages each mount their own bar, so
// remembering where the pill was lets the new bar glide from the old spot.
const lastPill = new Map<string, { x: number; y: number; w: number; h: number }>();

export function Tabs({ glideKey, items, value, onChange, size = "md", onDark = false, scrollable = false, wrap = false, className, style }: TabsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Position of the sliding pill behind the active tab. Not animated on the
  // very first measurement so it doesn't fly in from the corner.
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(() => (glideKey ? lastPill.get(glideKey) ?? null : null));
  const [ready, setReady] = useState(() => !!(glideKey && lastPill.has(glideKey)));
  const first = useRef(true);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const active = track.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!active) return setPill(null);
      const next = { x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth, h: active.offsetHeight };
      if (glideKey) lastPill.set(glideKey, next);
      setPill((p) => (p && p.x === next.x && p.y === next.y && p.w === next.w && p.h === next.h ? p : next));
    };
    let raf = 0;
    if (first.current && pill) {
      // Show the remembered spot for one frame, then glide to the new one.
      raf = requestAnimationFrame(() => requestAnimationFrame(measure));
    } else {
      measure();
    }
    first.current = false;
    const ro = new ResizeObserver(() => !raf && measure());
    ro.observe(track);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
      className={[styles.track, styles[size], onDark ? styles.trackOnDark : "", scrollable ? styles.trackScroll : "", wrap ? styles.trackWrap : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      role="tablist"
    >
      {pill && (
        <span
          aria-hidden
          className={[styles.pill, ready ? styles.pillAnimated : ""].filter(Boolean).join(" ")}
          style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)` }}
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
