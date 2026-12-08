"use client";
import { Orbit } from "./orbit";
import { useReducedMotion } from "@/lib/motion";
import { useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { FileText, Layers, MousePointer2, Play } from "lucide-react";
import type { LucideIcon } from "lucide-react";
const SIZE = 240;
const C = SIZE / 2;
const W = 138;
const H = 70;
const STEP = 29;
const layers: {
  label: string;
  icon: LucideIcon;
  meta: string;
}[] = [
  { label: "Story", icon: FileText, meta: "Annual story · ready" },
  { label: "Interactive H5", icon: MousePointer2, meta: "Explore · tap & scroll" },
  { label: "Yearly video", icon: Play, meta: "Film · independent playback" },
];
const slab = (cx: number, cy: number) =>
  `M${cx} ${cy - H / 2} L${cx + W / 2} ${cy} L${cx} ${cy + H / 2} L${cx - W / 2} ${cy} Z`;
const slabSide = (cx: number, cy: number, depth: number) =>
  `M${cx - W / 2} ${cy} L${cx} ${cy + H / 2} V${cy + H / 2 + depth} L${cx - W / 2} ${cy + depth} Z`;
const slabSideR = (cx: number, cy: number, depth: number) =>
  `M${cx} ${cy + H / 2} L${cx + W / 2} ${cy} V${cy + depth} L${cx} ${cy + H / 2 + depth} Z`;
const ease = [0.22, 1, 0.36, 1] as const;
export default function Bento16() {
  const reduce = !!useReducedMotion();
  const [spread, setSpread] = useState(false);
  const [hot, setHot] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), {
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
    setLocked(false);
    px.set(0);
    py.set(0);
    setSpread(false);
    setHot(null);
  };
  const gap = spread ? STEP + 22 : STEP;
  const baseY = C + 34;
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
          onPointerEnter={() => setSpread(true)}
          onPointerLeave={release}
          className="absolute inset-0 flex items-center justify-center p-4 [perspective:900px]"
        >
          <Orbit />
          <motion.div
            style={{ rotateX, rotateY, width: SIZE, height: SIZE }}
            className="[--technical-visual-scale:0.9] @sm:[--technical-visual-scale:1.08] @2xl:[--technical-visual-scale:1.16] relative shrink-0 scale-[0.9] [transform-style:preserve-3d] @sm:scale-[1.08] @2xl:scale-[1.16]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-[34px] rounded-full bg-neutral-900/[0.04] blur-2xl dark:bg-white/[0.06]"
            />

            <svg
              aria-hidden="true"
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <g transform="translate(18 18) scale(0.85)">
              {layers.map((layer, index) => {
                const cy = baseY - index * gap;
                const lit = (hot ?? layers.length - 1) === index;
                return (
                  <motion.g
                    key={layer.label}
                    initial={false}
                    animate={{ y: cy - baseY }}
                    transition={{ duration: 0.55, ease }}
                    onMouseEnter={() => setHot(index)}
                    onPointerEnter={() => setLocked(true)}
                    onPointerLeave={() => setLocked(false)}
                  >
                    <path
                      d={slabSide(C, baseY, 10)}
                      className={
                        lit
                          ? "fill-neutral-700 dark:fill-neutral-300"
                          : "fill-neutral-300 dark:fill-neutral-700"
                      }
                    />
                    <path
                      d={slabSideR(C, baseY, 10)}
                      className={
                        lit
                          ? "fill-neutral-800 dark:fill-neutral-200"
                          : "fill-neutral-200 dark:fill-neutral-800"
                      }
                    />
                    <path
                      d={slab(C, baseY)}
                      strokeWidth={1}
                      className={`transition-colors duration-300 ${
                        lit
                          ? "fill-neutral-900 stroke-neutral-900 dark:fill-white dark:stroke-white"
                          : "fill-white stroke-neutral-300 dark:fill-neutral-950 dark:stroke-neutral-700"
                      }`}
                    />

                    {[-1, 0, 1].map((k) => (
                      <line
                        key={k}
                        x1={C - W / 2 + (W / 4) * (k + 1)}
                        y1={baseY - (H / 4) * (k + 1)}
                        x2={C + (W / 4) * (k + 1)}
                        y2={baseY + H / 2 - (H / 4) * (k + 1)}
                        stroke="currentColor"
                        strokeWidth={0.75}
                        className={
                          lit
                            ? "text-white/20 dark:text-neutral-900/20"
                            : "text-neutral-200 dark:text-neutral-800"
                        }
                      />
                    ))}
                    <layer.icon
                      x={C - 7}
                      y={baseY - 7}
                      width={14}
                      height={14}
                      strokeWidth={2}
                      className={
                        lit
                          ? "text-white dark:text-neutral-900"
                          : "text-neutral-500 dark:text-neutral-400"
                      }
                    />
                  </motion.g>
                );
              })}
              </g>
            </svg>

            {layers.map((layer, index) => {
              const lit = hot === index;
              const cy = baseY - index * gap;
              return (
                <motion.span
                  key={layer.label}
                  initial={false}
                  animate={{ top: cy - 10, opacity: spread || lit ? 1 : 0.55 }}
                  transition={{ duration: 0.55, ease }}
                  style={{ translateZ: 0 }}
                  data-technical-pill className={`pointer-events-none absolute -right-8 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors duration-200 ${
                    lit
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                      : "border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
                  }`}
                >
                  {layer.label}
                </motion.span>
              );
            })}

            <motion.span
              initial={false}
              animate={{
                opacity: hot === null ? 0 : 1,
                y: hot === null ? 4 : 0,
              }}
              transition={{ duration: 0.2 }}
              style={{ translateZ: 0 }}
              data-technical-pill className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-neutral-900 px-2.5 py-1 text-[10px] font-medium text-white shadow-sm dark:bg-white dark:text-neutral-900"
            >
              {hot === null ? "" : layers[hot].meta}
            </motion.span>

            <motion.span
              animate={reduce ? undefined : { y: [0, -5, 0] }}
              transition={{
                duration: 4.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ translateZ: 0 }}
              data-technical-pill className="absolute left-[2%] top-[10%] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 shadow-sm will-change-transform dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
            >
              <Layers className="h-3 w-3 text-neutral-500 dark:text-neutral-400" />
              One story, two formats
            </motion.span>
          </motion.div>
        </motion.div>
        <div className="absolute left-6 top-1/2 hidden w-[148px] -translate-y-1/2 @2xl:block">
          <p className="text-[11px] font-medium text-neutral-500">
            One story, two outputs
          </p>
          <p className="mt-2 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
            The same annual story becomes an interactive page and a film.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
            Both formats in sync
          </span>
        </div>
        <div className="absolute right-6 top-1/2 hidden w-[148px] -translate-y-1/2 @2xl:block">
          {layers.map((layer, index) => (
            <button
              key={layer.label}
              type="button"
              onPointerEnter={() => {
                setHot(index);
                setSpread(true);
              }}
              onPointerLeave={() => {
                setHot(null);
                setSpread(false);
              }}
              onFocus={() => {
                setHot(index);
                setSpread(true);
              }}
              onBlur={() => {
                setHot(null);
                setSpread(false);
              }}
              onClick={() => {
                setHot(index);
                setSpread(true);
              }}
              className="flex w-full cursor-pointer items-start gap-2 rounded-md p-2 text-left transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:hover:bg-neutral-800"
            >
              <layer.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-500" />
              <span>
                <span className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                  {layer.label}
                </span>
                <span className="mt-0.5 block text-[10px] text-neutral-500">
                  {layer.meta}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
          H5 与视频交付
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          一份年度故事，交付可交互的 H5 和可独立播放的视频。
        </p>
      </div>
    </article>
  );
}
