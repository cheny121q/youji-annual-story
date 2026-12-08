"use client";
import { Orbit } from "./orbit";
import { useAnimationActive } from "@/components/animation-activity";
import { useReducedMotion } from "@/lib/motion";
import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { Gauge, Layers, Sparkles } from "lucide-react";
const SIZE = 240;
const C = SIZE / 2;
const CORE = 48;
type Trace = {
  d: string;
  delay: number;
  pad: [number, number];
};
const round = (v: number) => Math.round(v * 100) / 100;
const traces: Trace[] = [
  { d: `M${C} 8 L${C} ${C - CORE}`, delay: 0, pad: [C, 8] },
  { d: `M${SIZE - 8} ${C} L${C + CORE} ${C}`, delay: 0.9, pad: [SIZE - 8, C] },
  { d: `M8 ${C} L${C - CORE} ${C}`, delay: 2.7, pad: [8, C] },
  {
    d: `M${round(C - 78)} 14 L${round(C - 78)} ${round(C - 66)} L${round(C - 30)} ${round(C - 66)} L${round(C - 30)} ${C - CORE}`,
    delay: 0.45,
    pad: [round(C - 78), 14],
  },
  {
    d: `M${SIZE - 14} ${round(C - 78)} L${round(C + 66)} ${round(C - 78)} L${round(C + 66)} ${round(C - 30)} L${C + CORE} ${round(C - 30)}`,
    delay: 1.35,
    pad: [SIZE - 14, round(C - 78)],
  },
  {
    d: `M${round(C + 78)} ${SIZE - 14} L${round(C + 78)} ${round(C + 66)} L${round(C + 30)} ${round(C + 66)} L${round(C + 30)} ${C + CORE}`,
    delay: 2.25,
    pad: [round(C + 78), SIZE - 14],
  },
  {
    d: `M14 ${round(C + 78)} L${round(C - 66)} ${round(C + 78)} L${round(C - 66)} ${round(C + 30)} L${C - CORE} ${round(C + 30)}`,
    delay: 3.15,
    pad: [14, round(C + 78)],
  },
];
const specs = [
  {
    label: "Copy brief",
    icon: Layers,
    className: "-left-8 top-[14%]",
    delay: 0,
  },
  {
    label: "Style reference",
    icon: Gauge,
    className: "-right-10 top-[26%]",
    delay: 1.2,
  },
];
const ease = [0.22, 1, 0.36, 1] as const;
export default function Bento31() {
  const active = useAnimationActive();
  const reduce = !!useReducedMotion();
  const [load, setLoad] = useState(0.62);
  const [locked, setLocked] = useState(false);
  const lock = {
    onPointerEnter: () => setLocked(true),
    onPointerLeave: () => setLocked(false),
  };
  useEffect(() => {
    if (!active || reduce) return;
    const id = window.setInterval(() => {
      setLoad((v) => {
        const next = v + (Math.random() - 0.5) * 0.18;
        return Math.min(0.94, Math.max(0.28, next));
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, [active, reduce]);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), {
    stiffness: 160,
    damping: 18,
  });
  const track = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || locked) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const release = () => {
    px.set(0);
    py.set(0);
  };
  const pct = Math.round(load * 100);
  return (
    <article className="group relative flex h-full min-h-[380px] w-full flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="@container relative min-h-[220px] flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgb(0_0_0/0.07)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_70%)] dark:bg-[radial-gradient(circle,rgb(255_255_255/0.08)_1px,transparent_1px)]"
        />

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease }}
          onPointerMove={track}
          onPointerLeave={release}
          className="absolute inset-0 flex items-center justify-center p-4 [perspective:900px]"
        >
          <Orbit />
          <div className="pointer-events-none absolute left-8 top-1/2 hidden w-36 -translate-y-1/2 space-y-3 @2xl:block">
            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Image generation
            </p>
            <p className="text-2xl font-semibold tabular-nums tracking-tight text-neutral-900 dark:text-white">
              Story{" "}
              <span className="text-xs font-normal text-neutral-500">
                frames
              </span>
            </p>
            <div className="flex h-8 items-end gap-1">
              {[34, 54, 42, 72, 61, 82, 76, 92, 85, 100].map((height, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-sm bg-neutral-200 dark:bg-neutral-700"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
          <div className="pointer-events-none absolute right-8 top-1/2 hidden w-36 -translate-y-1/2 space-y-3 @2xl:block">
            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Creative inputs
            </p>
            {["Highlight copy", "Reference image", "Visual style"].map(
              (label) => (
                <p
                  key={label}
                  className="flex items-center gap-2 text-[11px] text-neutral-600 dark:text-neutral-400"
                >
                  <span className="h-1 w-1 rounded-full bg-neutral-400" />
                  {label}
                </p>
              ),
            )}
          </div>
          <motion.div
            style={{ rotateX, rotateY, width: SIZE, height: SIZE }}
            className="[--technical-visual-scale:0.9] @sm:[--technical-visual-scale:1.07] @2xl:[--technical-visual-scale:1.16] relative shrink-0 scale-[0.9] [transform-style:preserve-3d] @sm:scale-[1.07] @2xl:scale-[1.16]"
          >
            <motion.div
              aria-hidden="true"
              animate={{ scale: 0.9 + load * 0.35, opacity: 0.5 + load * 0.5 }}
              transition={{ duration: 1.6, ease }}
              className="absolute inset-[34px] rounded-full bg-neutral-900/[0.04] blur-2xl dark:bg-white/[0.06]"
            />

            <svg
              aria-hidden="true"
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              {traces.map((trace, i) => (
                <g key={i}>
                  <path
                    d={trace.d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-neutral-200 dark:text-neutral-800"
                  />

                  {!reduce && (
                    <motion.path
                      d={trace.d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={100}
                      strokeDasharray="14 200"
                      initial={{ strokeDashoffset: 14 }}
                      animate={{ strokeDashoffset: [14, -100] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        repeatDelay: 1.6,
                        delay: trace.delay,
                        ease: "easeIn",
                      }}
                      className="text-neutral-900 dark:text-white"
                    />
                  )}

                  <circle
                    cx={trace.pad[0]}
                    cy={trace.pad[1]}
                    r={2.5}
                    className="fill-neutral-300 dark:fill-neutral-700"
                  />
                </g>
              ))}
            </svg>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]">
              <div
                data-ai-core
                className="relative flex items-center justify-center rounded-[18px] border border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-950"
                style={{ width: CORE * 2, height: CORE * 2 }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-[7px] rounded-[12px] bg-[linear-gradient(to_right,rgb(0_0_0/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(0_0_0/0.045)_1px,transparent_1px)] [background-size:8px_8px] dark:bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)]"
                />

                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-900 text-white shadow-[0_2px_6px_-2px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-neutral-700 dark:bg-white dark:text-neutral-900 dark:shadow-[0_2px_6px_-2px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <Sparkles className="h-4 w-4" />
                  {!reduce && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [0.2, 0.7, 0.2] }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-xl ring-1 ring-neutral-400/60 dark:ring-white/30"
                    />
                  )}
                </div>
              </div>

              <div data-technical-pill className="absolute left-1/2 top-full mt-4 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium tabular-nums text-neutral-700 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 rounded-full bg-neutral-400 motion-safe:animate-ping" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-neutral-300" />
                </span>
                Visual synthesis · {pct}%
              </div>
            </div>

            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.label}
                  {...lock}
                  className={`group/chip absolute ${spec.className}`}
                >
                  <motion.span
                    animate={reduce ? undefined : { y: [null, -5, 0] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      delay: spec.delay,
                      ease: "easeInOut",
                    }}
                    data-technical-pill className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)] transition-colors group-hover/chip:border-neutral-900 group-hover/chip:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:group-hover/chip:border-white dark:group-hover/chip:text-white"
                  >
                    <Icon className="h-3 w-3 text-neutral-500 transition-colors group-hover/chip:text-inherit" />
                    {spec.label}
                  </motion.span>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
          视觉设计生成
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          结合高光文案与风格，生成对应的故事画面。
        </p>
      </div>
    </article>
  );
}
