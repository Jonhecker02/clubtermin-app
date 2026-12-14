"use client";

import { useEffect, useRef } from "react";
import styles from "./LaunchIntro.module.css";

// The logo (ClubTermine checklist) rebuilt from separate pieces so the camera
// can fly *between* them. Coordinates are the 512-unit icon grid, in %.
const U = 100 / 512;
const pct = (n: number) => `${n * U}%`;
const BOXES = [
  { y: 112, dim: true, filled: false },
  { y: 213, dim: false, filled: true },
  { y: 314, dim: true, filled: false },
];
const BARS = [
  { y: 137, dim: true },
  { y: 238, dim: false },
  { y: 339, dim: true },
];

const HOLD_MS = 450;
const DIVE_MS = 1500;
const MAX_WAIT_MS = 3000;
const ZOOM = 150;

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function LaunchIntro() {
  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const gap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) return;
    const el = root.current;
    const bd = backdrop.current;
    const st = stage.current;
    const g = gap.current;
    if (!el || !bd || !st || !g) return;

    const seek = new URLSearchParams(location.search).get("intro") === "seek";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;

    function finish() {
      if (done) return;
      done = true;
      html.removeAttribute("data-intro");
    }

    // p: 0 = logo at rest, 1 = fully through the gap.
    function frame(p: number) {
      const e = ease(p);
      const s = Math.exp(Math.log(ZOOM) * e);
      st!.style.transform = `scale(${s})`;
      const rect = g!.getBoundingClientRect();
      const gx = rect.left + rect.width / 2;
      const gy = rect.top + rect.height / 2;
      const L = st!.offsetWidth;
      // The corridor between the pieces is ~17.5 icon units wide on each side.
      const r = p <= 0 ? 0 : s * (17.5 / 512) * L * 1.7;
      bd!.style.setProperty("--x", `${gx}px`);
      bd!.style.setProperty("--y", `${gy}px`);
      bd!.style.setProperty("--r", `${r}px`);
      st!.style.opacity = p > 0.94 ? String(Math.max(0, (1 - p) / 0.06)) : "1";
    }

    function play() {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / DIVE_MS);
        frame(p);
        if (p < 1) raf = requestAnimationFrame(tick);
        else finish();
      };
      raf = requestAnimationFrame(tick);
    }

    // The overlay is already in the first HTML paint; once it has been drawn
    // the native launch screen can go (no black gap in between).
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const cap = (window as unknown as { Capacitor?: { Plugins?: { SplashScreen?: { hide: (o?: object) => unknown } } } }).Capacitor;
        try {
          cap?.Plugins?.SplashScreen?.hide({ fadeOutDuration: 0 });
        } catch {
          /* not in the native app */
        }
      }),
    );

    if (seek) {
      (window as unknown as { __introFrame: (p: number) => void }).__introFrame = frame;
      return;
    }
    if (reduced) {
      timer = setTimeout(finish, 300);
      return () => timer && clearTimeout(timer);
    }

    // Hold the logo briefly, and make sure the app behind it has loaded.
    const started = performance.now();
    const check = () => {
      const loaded = document.readyState === "complete";
      const waited = performance.now() - started;
      if (waited >= HOLD_MS && (loaded || waited >= MAX_WAIT_MS)) play();
      else timer = setTimeout(check, 50);
    };
    check();

    return () => {
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={root} className={styles.intro} aria-hidden="true">
      <div ref={backdrop} className={styles.backdrop} />
      <div ref={stage} className={styles.stage}>
        {BOXES.map((b) => (
          <span
            key={`b${b.y}`}
            className={[styles.piece, b.filled ? "" : styles.box, b.dim ? styles.dim : ""].join(" ")}
            style={{
              left: pct(90),
              top: pct(b.y),
              width: pct(85),
              height: pct(85),
              borderRadius: pct(b.filled ? 15 : 15),
              borderWidth: b.filled ? 0 : `${(7 / 512) * 7.61}lvh`,
            }}
          />
        ))}
        {BARS.map((b) => (
          <span
            key={`r${b.y}`}
            className={[styles.piece, b.dim ? styles.dim : ""].join(" ")}
            style={{ left: pct(210), top: pct(b.y), width: pct(200), height: pct(36), borderRadius: pct(9) }}
          />
        ))}
        <div ref={gap} className={styles.gap} />
      </div>
    </div>
  );
}
