"use client";

import { useSyncExternalStore } from "react";

type Section = `case-${number}` | "gallery" | "showcase";
export const STARTUP_SECTIONS = 6;
const ready = new Set<Section>();
const listeners = new Set<() => void>();
export function markStartupReady(section: Section): void {
  if (ready.has(section)) return;
  ready.add(section);
  listeners.forEach(listener => listener());
}
export function markStartupPending(section: Section): void {
  if (!ready.delete(section)) return;
  listeners.forEach(listener => listener());
}
export function useStartupReadyCount(): number {
  return useSyncExternalStore(callback => {
    listeners.add(callback);
    return () => { listeners.delete(callback); };
  }, () => ready.size, () => 0);
}
export function decodeImages(sources: string[]): Promise<unknown[]> {
  return Promise.all([...new Set(sources)].map(src => {
    const image = new Image();
    image.src = src;
    return image.decode();
  }));
}
