"use client";

import { useEffect } from "react";
import { assetPath, BASE_PATH } from "@/lib/asset-path";

/** Register after the first paint; cache only resources the visitor actually uses. */
export function ResourceCache() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const register = () => {
      timer = setTimeout(() => {
        if (!cancelled) navigator.serviceWorker.register(assetPath("/sw.js"), { scope: `${BASE_PATH}/`, updateViaCache: "none" }).catch(() => {});
      }, 1800);
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => { cancelled = true; clearTimeout(timer); window.removeEventListener("load", register); };
  }, []);
  return null;
}
