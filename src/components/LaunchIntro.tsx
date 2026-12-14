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

const HOLD_MS = 500;
const WIPE_MS = 750;
const MAX_WAIT_MS = 3000;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
// Quick start, long soft landing — feels like a flick.
const ease = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);


export function LaunchIntro() {
  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) return;
    const el = root.current;
    const bd = backdrop.current;
    const st = stage.current;
    if (!el || !bd || !st) return;

    const seek = new URLSearchParams(location.search).get("intro") === "seek";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;

    function finish() {
      if (done) return;
      done = true;
      html.removeAttribute("data-intro");
      html.style.background = "";
    }

    // p: 0 = logo page at rest, 1 = swiped away to the left. The logo rows
    // trail behind the page a little, so the swipe feels springy.
    function frame(p: number) {
      const w = window.innerWidth;
      const e = ease(p);
      el!.style.transform = `translate3d(${-e * (w + 40)}px,0,0)`;
      el!.style.setProperty("--shadow", String(Math.min(1, p * 6) * (1 - clamp01((p - 0.85) / 0.15))));
      rows.current.forEach((r, i) => {
        if (!r) return;
        const lag = ease(clamp01((p - i * 0.05) / 0.9));
        r.style.transform = `translate3d(${-(lag - e) * w * 0.45}px,0,0)`;
      });
    }

    function play() {
      html.style.background = "";
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / WIPE_MS);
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
        {BOXES.map((b, i) => (
          <div
            key={b.y}
            ref={(n) => {
              rows.current[i] = n as unknown as HTMLSpanElement | null;
            }}
            className={styles.row}
          >
            <span
              className={[styles.piece, b.filled ? "" : styles.box, b.dim ? styles.dim : ""].join(" ")}
              style={{
                left: pct(90),
                top: pct(b.y),
                width: pct(85),
                height: pct(85),
                borderRadius: pct(15),
                borderWidth: b.filled ? 0 : `${(7 / 512) * 7.61}lvh`,
              }}
            />
            <span
              className={[styles.piece, BARS[i].dim ? styles.dim : ""].join(" ")}
              style={{ left: pct(210), top: pct(BARS[i].y), width: pct(200), height: pct(36), borderRadius: pct(9) }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
