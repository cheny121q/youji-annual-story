"use client";

import { useIntroDone } from "@/lib/intro";
import { features } from "@/lib/config";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

const LENIS_OPTIONS = {
  duration: 1.6,
  easing: (t: number): number => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical" as const,
  gestureOrientation: "vertical" as const,
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
};

const ANCHOR_OFFSET = -100;
let scrollInstance: Lenis | null = null;

export function settleOuterScroll(): void {
  scrollInstance?.scrollTo(window.scrollY, { immediate: true });
}

export function scrollByInput(delta: number): void {
  if (scrollInstance) scrollInstance.scrollTo(scrollInstance.targetScroll + delta);
  else window.scrollBy({ top: delta, behavior: "instant" });
}

export function scrollToPosition(top: number): void {
  if (scrollInstance) scrollInstance.scrollTo(top, { duration: 0.9 });
  else window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

export function SmoothScroll({ children }: { children: ReactNode }): ReactNode {
  const introDone = useIntroDone();
  useEffect(() => {
    if (!features.smoothScroll) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis(LENIS_OPTIONS);
    scrollInstance = lenis;
    if (!introDone) lenis.stop();

    function raf(time: number): void {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }
    let frame = requestAnimationFrame(raf);

    function handleAnchorClick(event: MouseEvent): void {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const element = document.querySelector(href);
      if (!element || !(element instanceof HTMLElement)) return;
      event.preventDefault();
      const offset = element.id === "works" && window.matchMedia("(min-width: 768px)").matches
        ? 0
        : ANCHOR_OFFSET;
      lenis.scrollTo(element, { offset });
    }

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
      cancelAnimationFrame(frame);
      if (scrollInstance === lenis) scrollInstance = null;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (introDone) scrollInstance?.start();
    else scrollInstance?.stop();
  }, [introDone]);

  return <>{children}</>;
}
