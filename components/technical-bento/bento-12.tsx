"use client";
import { Orbit } from "./orbit";
import { useReducedMotion } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { Globe2, Zap } from "lucide-react";
const SIZE = 240;
const C = SIZE / 2;
const R = 88;
type Region = {
  name: string;
  ms: string;
  x: number;
  y: number;
  chip: string;
  delay: number;
};
const regions: Region[] = [
  {
    name: "Cover",
    ms: "01",
    x: 108,
    y: 88,
    chip: "-left-10 top-[22%]",
    delay: 0,
  },
  {
    name: "Chapters",
    ms: "02",
    x: 94,
    y: 154,
    chip: "-left-6 bottom-[8%]",
    delay: 1.4,
  },
  {
    name: "Gallery",
    ms: "03",
    x: 170,
    y: 118,
    chip: "-right-10 top-[44%]",
    delay: 2.6,
  },
];
const hub = { x: C, y: C - R };
const arc = (r: Region) => {
  const bow = r.x < C ? -40 : 40;
  return `M${r.x} ${r.y} Q${(r.x + hub.x) / 2 + bow} ${(r.y + hub.y) / 2 - 20} ${hub.x} ${hub.y}`;
};
const ease = [0.22, 1, 0.36, 1] as const;
export default function Bento12() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [detailed, setDetailed] = useState(false);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      setExpanded(
        entry.contentRect.height >= 440 && entry.contentRect.width >= 430,
      );
      setDetailed(
        entry.contentRect.height >= 440 && entry.contentRect.width >= 820,
      );
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  const reduce = !!useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const lock = {
    onPointerEnter: () => setLocked(true),
    onPointerLeave: () => setLocked(false),
  };
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-12, 12]), {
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
  return (
    <article className="group relative flex h-full min-h-[380px] w-full flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div
        ref={stageRef}
        className="@container relative min-h-[220px] flex-1 overflow-hidden"
      >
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
          <motion.div
            style={{
              rotateX,
              rotateY,
              width: expanded ? 312 : SIZE,
              height: expanded ? 312 : SIZE,
            }}
            className="[--technical-visual-scale:0.78] @sm:[--technical-visual-scale:0.9] @2xl:[--technical-visual-scale:1] relative max-w-full shrink-0 scale-[0.78] [transform-style:preserve-3d] @sm:scale-[0.9] @2xl:scale-100"
          >
            <div
              aria-hidden="true"
              className="absolute inset-[40px] rounded-full bg-neutral-900/[0.04] blur-2xl dark:bg-white/[0.06]"
            />

            <svg
              aria-hidden="true"
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <g transform="translate(18 18) scale(0.85)">
              <circle
                cx={C}
                cy={C}
                r={R}
                className="fill-neutral-200 stroke-neutral-400 dark:fill-neutral-950 dark:stroke-neutral-700"
                strokeWidth={1.25}
              />

              {[0.2, 0.55, 0.85].map((f) => (
                <ellipse
                  key={f}
                  cx={C}
                  cy={C}
                  rx={R * f}
                  ry={R}
                  fill="none"
                  stroke="currentColor"
                  className="text-neutral-400 dark:text-neutral-700"
                />
              ))}
              <line
                x1={C}
                y1={C - R}
                x2={C}
                y2={C + R}
                stroke="currentColor"
                className="text-neutral-400 dark:text-neutral-700"
              />

              {[-0.6, -0.3, 0, 0.3, 0.6].map((f) => {
                const y = C + R * f;
                const half = Math.sqrt(R * R - (R * f) ** 2);
                return (
                  <line
                    key={f}
                    x1={C - half}
                    x2={C + half}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    className="text-neutral-400 dark:text-neutral-700"
                  />
                );
              })}

              {regions.map((region) => {
                const lit = active === region.name;
                return (
                  <g key={region.name}>
                    <path
                      d={arc(region)}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={lit ? 1.5 : 1}
                      strokeDasharray={lit ? undefined : "3 3"}
                      className={`transition-colors duration-300 ${
                        lit
                          ? "text-neutral-900 dark:text-white"
                          : "text-neutral-300 dark:text-neutral-700"
                      }`}
                    />
                    {!reduce && (
                      <motion.path
                        d={arc(region)}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        pathLength={100}
                        strokeDasharray="12 88"
                        animate={{ strokeDashoffset: [100, 0] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: "linear",
                          delay: region.delay * 0.5,
                        }}
                        className="text-neutral-900 dark:text-white"
                      />
                    )}
                    {!reduce && (
                      <motion.circle
                        cx={region.x}
                        cy={region.y}
                        initial={{ r: 4, opacity: 0.5 }}
                        animate={{ r: [4, 12], opacity: [0.5, 0] }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          delay: region.delay * 0.5,
                          ease: "easeOut",
                        }}
                        className="fill-neutral-900 dark:fill-white"
                      />
                    )}
                    <circle
                      cx={region.x}
                      cy={region.y}
                      r={lit ? 4.5 : 3.5}
                      className="fill-neutral-900 stroke-white transition-all duration-300 dark:fill-white dark:stroke-neutral-950"
                      strokeWidth={2}
                    />
                  </g>
                );
              })}

              <circle
                cx={hub.x}
                cy={hub.y}
                r={8}
                strokeWidth={3}
                className="fill-neutral-900 stroke-white dark:fill-white dark:stroke-neutral-900"
              />
              <Zap
                x={hub.x - 4}
                y={hub.y - 4}
                width={8}
                height={8}
                strokeWidth={2.5}
                className="text-white dark:text-neutral-900"
              />
              </g>
            </svg>

            {regions.map((region) => {
              const lit = active === region.name;
              return (
                <button
                  key={region.name}
                  type="button"
                  onClick={() => setActive(region.name)}
                  onMouseEnter={() => setActive(region.name)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(region.name)}
                  onBlur={() => setActive(null)}
                  {...lock}
                  className={`absolute cursor-pointer focus-visible:outline-none ${region.chip}`}
                >
                  <motion.span
                    animate={reduce ? undefined : { y: [0, -5, 0] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: region.delay,
                    }}
                    data-technical-pill className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors duration-200 will-change-transform ${
                      lit
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                        : "border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
                    }`}
                  >
                    <Globe2
                      className={`h-3 w-3 ${
                        lit
                          ? "text-white dark:text-neutral-900"
                          : "text-neutral-500 dark:text-neutral-400"
                      }`}
                    />
                    {region.name}
                    <span
                      className={`tabular-nums ${
                        lit
                          ? "text-neutral-300 dark:text-neutral-500"
                          : "text-neutral-400 dark:text-neutral-500"
                      }`}
                    >
                      {region.ms}
                    </span>
                  </motion.span>
                </button>
              );
            })}
          </motion.div>
        </motion.div>
        {detailed && (
          <>
            <div className="pointer-events-none absolute left-6 top-1/2 w-[156px] -translate-y-1/2 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                Layout preview
              </p>
              <div className="mt-3 space-y-4">
                {regions.map((region) => (
                  <div key={region.name}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        {region.name}
                      </span>
                      <span className="tabular-nums text-neutral-900 dark:text-white">
                        {region.ms}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 rounded-full bg-neutral-100 dark:bg-neutral-800">
                      <div
                        className="h-full rounded-full bg-neutral-300 dark:bg-neutral-600"
                        style={{ width: `${100 - parseInt(region.ms)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute right-6 top-1/2 w-[156px] -translate-y-1/2 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
                All sections linked
              </div>
              <p className="mt-4 text-[11px] text-neutral-500">
                Story sections
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-neutral-900 dark:text-white">
                06
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 text-[11px] dark:border-neutral-800">
                <span className="text-neutral-500">Visual checks</span>
                <span className="tabular-nums text-neutral-700 dark:text-neutral-300">
                  Ready
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="px-6 pb-6 pt-2">
        <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
          HTML 页面搭建
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          编排文案和故事图片，搭建 HTML 落地页。
        </p>
      </div>
    </article>
  );
}
