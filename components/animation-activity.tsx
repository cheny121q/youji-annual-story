"use client";

import { useInView } from "motion/react";
import { createContext, useContext, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

const ActiveContext = createContext(true);
const subscribe = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const readVisibility = () => !document.hidden;
const serverVisibility = () => true;

export const useAnimationActive = () => useContext(ActiveContext);

export function AnimationActivity({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { margin: "80px 0px" });
  const pageVisible = useSyncExternalStore(subscribe, readVisibility, serverVisibility);
  const active = near && pageVisible;
  const paused = useRef<Animation[]>([]);

  useEffect(() => {
    if (active) {
      paused.current.forEach((animation) => { if (animation.playState === "paused") animation.play(); });
      paused.current = [];
    } else {
      ref.current?.getAnimations({ subtree: true }).forEach((animation) => {
        if (animation.playState === "running") {
          animation.pause();
          paused.current.push(animation);
        }
      });
    }
  }, [active]);

  return (
    <ActiveContext.Provider value={active}>
      <div ref={ref} className={className} data-animation-active={active}>{children}</div>
    </ActiveContext.Provider>
  );
}
