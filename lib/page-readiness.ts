"use client";

import { useSyncExternalStore } from "react";

type Section = "first-case" | "showcase-images" | "gallery-images";
const ready = new Set<Section>();
const listeners = new Set<() => void>();
export const PAGE_READY_STEPS = 3;

export function markPageReady(section: Section): void {
  if (ready.has(section)) return;
  ready.add(section);
  listeners.forEach(listener => listener());
}

export function usePageReadyCount(): number {
  return useSyncExternalStore(callback => {
    listeners.add(callback);
    return () => { listeners.delete(callback); };
  }, () => ready.size, () => 0);
}

/** Decode shared display images once; failed files retain their existing fallback. */
export async function prepareImages(sources: string[]): Promise<void> {
  await Promise.allSettled([...new Set(sources)].map(src => {
    const image = new Image();
    image.src = src;
    return image.decode();
  }));
}
