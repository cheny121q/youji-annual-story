"use client";

import { useEffect } from "react";
import { assetPath, BASE_PATH } from "@/lib/asset-path";

/** Register after the first paint; cache only resources the visitor actually uses. */
export function ResourceCache() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    // Do not wait for window.load: Safari can keep that event pending on media.
    const timer = setTimeout(() => {
      void navigator.serviceWorker.register(assetPath("/sw.js"), { scope: `${BASE_PATH}/`, updateViaCache: "none" }).catch(() => {});
    }, 1800);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
