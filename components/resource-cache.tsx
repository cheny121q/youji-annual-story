"use client";

import { useEffect } from "react";
import { assetPath, BASE_PATH } from "@/lib/asset-path";
import { useIntroDone } from "@/lib/intro";

/** Install after entry so client claiming cannot duplicate in-flight startup downloads. */
export function ResourceCache() {
  const introDone = useIntroDone();
  useEffect(() => {
    if (!introDone || !("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    // A prepared homepage is a bounded milestone; window.load can wait on media.
    const timer = setTimeout(() => {
      void navigator.serviceWorker.register(assetPath("/sw.js"), { scope: `${BASE_PATH}/`, updateViaCache: "none" }).catch(() => {});
    }, 1800);
    return () => clearTimeout(timer);
  }, [introDone]);
  return null;
}
