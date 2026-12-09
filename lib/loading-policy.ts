"use client";

import { useSyncExternalStore } from "react";
import { useIntroDone } from "@/lib/intro";

const subscribe = () => () => {};

export function isWebKit(): boolean {
  return /AppleWebKit/.test(navigator.userAgent) &&
    !/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent);
}

export function useWebKit(): boolean {
  return useSyncExternalStore(subscribe, isWebKit, () => false);
}

// WebKit schedules offscreen media conservatively. Prepare the visible homepage
// first, then warm all four cases together without holding its loading screen.
export function usePrepareBackground(): boolean {
  const immediate = useSyncExternalStore(subscribe, () => !isWebKit(), () => false);
  const introDone = useIntroDone();
  return immediate || introDone;
}
