"use client";
import { useEffect, useRef, useState } from "react";
import { useAnimationActive } from "@/components/animation-activity";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import {
  Check,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
type Job = {
  name: string;
  icon: LucideIcon;
  from: string;
  to: string[];
};
const jobs: Job[] = [
  {
    name: "app-events.json",
    icon: FileText,
    from: "APP",
    to: ["Timeline", "Moments", "Ready"],
  },
  {
    name: "journal.csv",
    icon: FileSpreadsheet,
    from: "CSV",
    to: ["Notes", "Events", "Ready"],
  },
  {
    name: "photos.zip",
    icon: ImageIcon,
    from: "IMG",
    to: ["Scenes", "Frames", "Ready"],
  },
];
type Phase = "drop" | "process" | "done";
const ease = [0.22, 1, 0.36, 1] as const;
const R = 26;
const CIRC = 2 * Math.PI * R;
export default function Bento25() {
  const active = useAnimationActive();
  const reduce = !!useReducedMotion();
  const [inView, setInView] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(reduce ? "done" : "drop");
  const [progress, setProgress] = useState(0);
  const [hovering, setHovering] = useState(false);
  const job = jobs[index % jobs.length];
  const elapsed = useRef(0);
  const timelineIndex = useRef(index);
  useEffect(() => {
    if (timelineIndex.current !== index) {
      timelineIndex.current = index;
      elapsed.current = 0;
    }
    if (!active || !inView || reduce) return;
    const started = performance.now();
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => {
      if (ms > elapsed.current) timers.push(window.setTimeout(() => !cancelled && fn(), ms - elapsed.current));
    };
    at(700, () => setPhase("process"));
    for (let i = 1; i <= 10; i++) at(700 + i * 130, () => setProgress(i / 10));
    at(2200, () => setPhase("done"));
    at(4600, () => {
      setPhase("drop");
      setProgress(0);
      setIndex((n) => n + 1);
    });
    return () => {
      cancelled = true;
      elapsed.current += performance.now() - started;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [active, inView, reduce, index]);
  const Icon = job.icon;
  const displayPhase = reduce ? "done" : phase;
  return (
    <article className="group relative flex h-full min-h-[380px] w-full flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="@container relative min-h-[220px] flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgb(0_0_0/0.07)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] dark:bg-[radial-gradient(circle,rgb(255_255_255/0.08)_1px,transparent_1px)]"
        />

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          onViewportEnter={() => setInView(true)}
          transition={{ duration: 0.6, ease }}
          className="absolute inset-0 flex items-center justify-center px-6 py-5"
        >
          <div className="relative w-full max-w-[216px] @2xl:max-w-[270px]">
            <div className="pointer-events-none absolute -left-8 top-1/2 z-10 flex h-[140px] w-16 -translate-y-1/2 items-center justify-center @sm:-left-16 @2xl:-left-[88px]">
              <AnimatePresence mode="wait">
                {displayPhase === "drop" && (
                  <motion.div
                    key={job.name}
                    initial={{ opacity: 0, y: -30, rotate: -6 }}
                    animate={{ opacity: 1, y: 0, rotate: -3 }}
                    exit={{ opacity: 0, x: 60, scale: 0.7 }}
                    transition={{ duration: 0.5, ease }}
                    className="flex h-[88px] w-16 flex-col justify-between rounded-lg border border-neutral-200 bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.14)] dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-none"
                  >
                    <Icon className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                    <div className="space-y-1">
                      <div className="h-1 w-full rounded-full bg-neutral-200 dark:bg-neutral-800" />
                      <div className="h-1 w-3/4 rounded-full bg-neutral-200 dark:bg-neutral-800" />
                    </div>
                    <span className="truncate text-[9px] font-medium text-neutral-500">
                      {job.name}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              aria-label="Import another annual data source"
              onClick={() => {
                setPhase("drop");
                setProgress(0);
                setIndex((value) => value + 1);
              }}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              animate={{ scale: hovering && !reduce ? 1.03 : 1 }}
              transition={{ duration: 0.25 }}
              className={`relative flex h-[136px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-neutral-900 ${
                displayPhase === "drop" && !hovering
                  ? "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-950"
                  : "border-neutral-900 bg-neutral-50 dark:border-white dark:bg-neutral-900"
              }`}
            >
              <div className="relative flex h-16 w-16 items-center justify-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 64"
                  className="absolute inset-0 h-full w-full -rotate-90"
                >
                  <circle
                    cx={32}
                    cy={32}
                    r={R}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    className="text-neutral-200 dark:text-neutral-800"
                  />
                  <motion.circle
                    cx={32}
                    cy={32}
                    r={R}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    initial={false}
                    animate={{
                      strokeDashoffset:
                        CIRC * (1 - (displayPhase === "done" ? 1 : progress)),
                    }}
                    transition={{ duration: 0.2 }}
                    className="text-neutral-900 dark:text-white"
                  />
                </svg>
                <AnimatePresence mode="wait" initial={false}>
                  {displayPhase === "done" ? (
                    <motion.span
                      key="done"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.3, ease }}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    >
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="up"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.3, ease }}
                      className="text-neutral-500 dark:text-neutral-400"
                    >
                      <Upload className="h-5 w-5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <span className="mt-2 text-[10px] font-medium tabular-nums text-neutral-500">
                {hovering
                  ? "Add more data"
                  : displayPhase === "drop"
                    ? "Drop annual data"
                    : displayPhase === "process"
                      ? `Importing · ${Math.round(progress * 100)}%`
                      : `${job.from} imported`}
              </span>

              <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                <AnimatePresence>
                  {displayPhase === "done" &&
                    job.to.map((out, i) => (
                      <motion.span
                        key={out}
                        initial={{ opacity: 0, y: 8, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.35, delay: i * 0.08, ease }}
                        data-technical-pill className="whitespace-nowrap rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
                      >
                        {out}
                      </motion.span>
                    ))}
                </AnimatePresence>
              </div>
            </motion.button>
          </div>
        </motion.div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
          App 数据接入
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          接入你选定的 App 年度数据。
        </p>
      </div>
    </article>
  );
}
