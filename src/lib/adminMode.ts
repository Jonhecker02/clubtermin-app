"use client";

import { useSyncExternalStore } from "react";

// "Admin mode" is a sticky, device-local preference: once switched on it stays
// on across tabs (Profil, Ankündigungen…) and app restarts until switched off.
const KEY = "ct-admin-mode";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let current: boolean | null = null;

function snapshot(): boolean {
  if (current === null) current = read();
  return current;
}

export function setAdminMode(on: boolean) {
  current = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* private mode — keeps working for this session */
  }
  listeners.forEach((l) => l());
}

export function useAdminMode(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    snapshot,
    () => false,
  );
}
