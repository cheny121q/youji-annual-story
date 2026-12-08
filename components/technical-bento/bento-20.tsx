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
import { GitBranch, Rocket, Tag } from "lucide-react";
const SIZE = 240;
const TILT = 32;
const body =
  "M120 34 C127 48 133 64 133 84 V138 L129 154 H111 L107 138 V84 C107 64 113 48 120 34 Z";
const nose = "M120 34 C127 48 132 62 133 80 H107 C108 62 113 48 120 34 Z";
const finLeft = "M107 116 L88 148 L92 160 L107 146 Z";
const finRight = "M133 116 L152 148 L148 160 L133 146 Z";
const nozzle = "M112 154 H128 L131 164 H109 Z";
const streaks = [
  { x: 96, y1: 60, y2: 96, delay: 0 },
  { x: 146, y1: 84, y2: 128, delay: 0.5 },
  { x: 90, y1: 128, y2: 160, delay: 0.9 },
  { x: 154, y1: 40, y2: 70, delay: 0.3 },
];
const badges = [
  { label: "Shot plan", icon: Tag, className: "-left-6 top-[14%]", delay: 0 },
  {
    label: "Local model",
    icon: GitBranch,
    className: "-right-6 top-[34%]",
    delay: 1.4,
  },
];
const ease = [0.22, 1, 0.36, 1] as const;
export default function Bento20() {
  const reduce = !!useReducedMotion();
  const [ignite, setIgnite] = useState(false);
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
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const release = () => {
    px.set(0);
    py.set(0);
    setIgnite(false);
  };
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
          onPointerEnter={() => setIgnite(true)}
          onPointerLeave={release}
          className="absolute inset-0 flex items-center justify-center p-4 [perspective:900px]"
        >
          <Orbit />
          <motion.div
            style={{ rotateX, rotateY, width: SIZE, height: SIZE }}
            className="[--technical-visual-scale:0.88] @sm:[--technical-visual-scale:1.02] @2xl:[--technical-visual-scale:1.12] relative shrink-0 scale-[0.88] [transform-style:preserve-3d] @sm:scale-[1.02] @2xl:scale-[1.12]"
          >
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: ignite ? 1 : 0.6, scale: ignite ? 1.15 : 1 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-[34px] rounded-full bg-neutral-900/[0.05] blur-2xl dark:bg-white/[0.07]"
            />

            <svg
              aria-hidden="true"
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <g transform="translate(18 18) scale(0.85)">
              <line
                x1={40}
                y1={200}
                x2={200}
                y2={40}
                stroke="currentColor"
                strokeDasharray="3 6"
                className="text-neutral-200 dark:text-neutral-800"
              />
              <g transform={`rotate(${TILT} 120 120)`}>
                {streaks.map((line) => (
                  <motion.line
                    key={line.x}
                    x1={line.x}
                    x2={line.x}
                    y1={line.y1}
                    y2={line.y2}
                    stroke="currentColor"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                    initial={false}
                    animate={
                      reduce
                        ? { opacity: 0 }
                        : ignite
                          ? { opacity: [0, 0.7, 0], y: [-16, 40] }
                          : { opacity: 0, y: -16 }
                    }
                    transition={{
                      duration: 0.7,
                      repeat: Infinity,
                      ease: "easeIn",
                      delay: line.delay,
                    }}
                    className="text-neutral-400 dark:text-neutral-500"
                  />
                ))}

                <motion.g
                  initial={false}
                  animate={
                    reduce
                      ? { y: 0 }
                      : ignite
                        ? { y: -22 }
                        : { y: [null, -5, 0] }
                  }
                  transition={
                    ignite
                      ? { duration: 0.6, ease }
                      : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  {[
                    { x: 120, len: 34, w: 3, o: 0.9 },
                    { x: 115, len: 22, w: 1.5, o: 0.5 },
                    { x: 125, len: 26, w: 1.5, o: 0.5 },
                  ].map((jet, i) => (
                    <motion.line
                      key={jet.x}
                      x1={jet.x}
                      x2={jet.x}
                      y1={166}
                      y2={166 + jet.len}
                      stroke="currentColor"
                      strokeWidth={jet.w}
                      strokeLinecap="round"
                      initial={false}
                      animate={
                        reduce
                          ? { opacity: jet.o, scaleY: 1 }
                          : {
                              scaleY: ignite
                                ? [null, 2.2, 1.6, 1.4]
                                : [null, 1.1, 0.7, 0.9],
                              opacity: ignite
                                ? [null, 1, jet.o, 1]
                                : [null, jet.o, jet.o * 0.5, jet.o * 0.8],
                            }
                      }
                      transition={{
                        duration: ignite ? 0.35 : 1.1,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.1,
                      }}
                      style={{ originX: `${jet.x}px`, originY: "166px" }}
                      className="text-neutral-900 dark:text-white"
                    />
                  ))}

                  <path
                    d={finLeft}
                    strokeWidth={1}
                    className="fill-neutral-200 stroke-neutral-400 dark:fill-neutral-800 dark:stroke-neutral-600"
                  />
                  <path
                    d={finRight}
                    strokeWidth={1}
                    className="fill-neutral-200 stroke-neutral-400 dark:fill-neutral-800 dark:stroke-neutral-600"
                  />
                  <path
                    d={body}
                    strokeWidth={1.25}
                    className="fill-white stroke-neutral-400 dark:fill-neutral-950 dark:stroke-neutral-600"
                  />

                  <path
                    d="M126 84 V138 L124 152 H129 L133 138 V84 C133 76 131 68 128 60 C129 68 127 76 126 84 Z"
                    className="fill-neutral-100 dark:fill-neutral-800"
                  />
                  <path d={nose} className="fill-neutral-900 dark:fill-white" />

                  {[96, 130].map((y) => (
                    <line
                      key={y}
                      x1={107.5}
                      x2={132.5}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth={0.75}
                      className="text-neutral-300 dark:text-neutral-700"
                    />
                  ))}

                  <circle
                    cx={120}
                    cy={110}
                    r={6.5}
                    strokeWidth={2}
                    className="fill-neutral-100 stroke-neutral-900 dark:fill-neutral-800 dark:stroke-white"
                  />
                  <circle
                    cx={118.5}
                    cy={108.5}
                    r={1.75}
                    className="fill-white dark:fill-neutral-500"
                  />
                  <path
                    d={nozzle}
                    className="fill-neutral-900 dark:fill-white"
                  />
                </motion.g>
              </g>
              </g>
            </svg>

            {badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <motion.span
                  key={badge.label}
                  animate={reduce ? undefined : { y: [0, -5, 0] }}
                  transition={{
                    duration: 4.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: badge.delay,
                  }}
                  style={{ translateZ: 0 }}
                  data-technical-pill className={`absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-700 shadow-sm will-change-transform dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 ${badge.className}`}
                >
                  <Icon className="h-3 w-3 text-neutral-500 dark:text-neutral-400" />
                  {badge.label}
                </motion.span>
              );
            })}

            <motion.span
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              style={{ translateZ: 0 }}
              data-technical-pill className="absolute bottom-[8%] left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-[11px] font-medium text-neutral-100 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] dark:shadow-none"
            >
              <Rocket className="h-3 w-3" />
              {ignite ? "Rendering video…" : "Video draft ready"}
            </motion.span>
          </motion.div>
        </motion.div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
          分镜与动画生成
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          适配图片、设计转场，调用本地视频模型。
        </p>
      </div>
    </article>
  );
}
