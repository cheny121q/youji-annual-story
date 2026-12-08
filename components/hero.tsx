"use client";

import { markIntroDone } from "@/lib/intro";
import { STARTUP_SECTIONS, useStartupReadyCount } from "@/lib/startup-readiness";
import Image from "next/image";
import { assetPath } from "@/lib/asset-path";

import AlbumRail, { type AlbumRailItem } from "@/components/album-rail";
import { MagneticLink } from "@/components/magnetic-link";
import { softEase, useReducedMotion } from "@/lib/motion";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import styles from "./hero.module.css";

export const HERO_COVERS = [
  { file: "wealth-report.webp", title: "财富 · 年度报告", motion: { src: assetPath("/album-covers/wealth-report-r1.mp4"), posterHasTitle: false, title: { src: assetPath("/album-covers/wealth-report-title.webp"), x: 0.07, y: 0.045, width: 0.86, breathe: 0.025, period: 2.5833335000 } } },
  { file: "map-footprints.webp", title: "百度地图 · 年度足迹", motion: { src: assetPath("/map-footprints/media/S01-r3-9150d114e1c5.mp4"), positionY: 0.75, title: { src: assetPath("/map-footprints/assets/cover-title.webp"), x: 0.14, y: 0.085, width: 0.72, breathe: 0.025, period: 2.6 } } },
  { file: "little-prince.webp", title: "如流 · 年度回忆", motion: { src: assetPath("/little-prince/a30-video/production/clips/S01.mp4"), positionY: 0.59, title: { src: assetPath("/little-prince/assets/cover-title-2026-no-glow.webp"), x: 0.155, y: 0.07, width: 0.69, breathe: 0.025, period: 2.6 } } },
  { file: "baidu-search.webp", title: "百度 · 搜索年度报告", motion: { src: assetPath("/baidu-report/media/S01-ce46c9a72d42.mp4"), positionY: 0.24, title: { src: assetPath("/baidu-report/assets/cover-title.webp"), x: 0.225, y: 0.70, width: 0.60, breathe: 0.025, period: 2.6 } } },
  { file: "cinema-report.webp", title: "观影 · 年度报告", motion: { src: assetPath("/album-covers/cinema-report-r2.mp4"), posterHasTitle: false, title: { src: assetPath("/album-covers/cinema-report-title.webp"), x: 0.07, y: 0.045, width: 0.86, breathe: 0.025, period: 2.5833335000 } } },
  { file: "music-report.webp", title: "音乐 · 年度报告", motion: { src: assetPath("/album-covers/music-report-r2.mp4"), posterHasTitle: false, title: { src: assetPath("/album-covers/music-report-title.webp"), x: 0.08, y: 0.1, width: 0.84, breathe: 0.025, period: 2.5833335000 } } },
  { file: "ip-companions.webp", title: "这一年，有搭子真好", motion: { src: assetPath("/album-covers/ip-companions-r1.mp4"), posterHasTitle: false, title: { src: assetPath("/album-covers/ip-companions-title.webp"), x: 0.08, y: 0.315, width: 0.84, breathe: 0.025, period: 2.6 } } },
].map(({ file, title, motion }) => ({
  src: assetPath(`/album-covers/${file}`),
  alt: title,
  title,
  subtitle: "2026 年度故事",
  motion,
}));

// Homepage cards start on the exact composited video frame, never the design original.
const HERO_DISPLAY_COVERS: AlbumRailItem[] = HERO_COVERS.map((cover) => {
  const item: AlbumRailItem = cover.src.endsWith("/map-footprints.webp")
    ? {
        src: assetPath("/album-covers/music-beat-report-r1.webp"),
        alt: "2026年度听歌报告，黑胶唱片与彩色节拍器",
        title: "音乐 · 年度听歌报告",
        subtitle: "2026 年度故事",
        motion: { src: assetPath("/album-covers/music-beat-report-titled-r1.mp4"), posterHasTitle: true },
      }
    : cover;
  const filename = item.src.split("/").pop()!;
  return {
    ...item,
    src: assetPath(`/album-covers/video-first-frames/${filename}`),
    motion: item.motion ? { ...item.motion, posterHasTitle: true } : undefined,
  };
});

function IntroLoader({ progress, canSkip, failed, onSkip }: { progress: number; canSkip: boolean; failed: boolean; onSkip: () => void }): ReactNode {
  return (
    <motion.div
      data-intro-loader
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: softEase }}
      role="progressbar"
      aria-label="正在加载首页"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      className="bg-background fixed inset-0 z-[100] flex items-center justify-center"
    >
      <p aria-hidden="true" className="text-foreground absolute top-6 left-6 text-[clamp(88px,15vw,200px)] leading-none font-medium tracking-tighter sm:top-10 sm:left-10">Loading...</p>
      <div className="relative" style={{ width: "clamp(120px, 14vw, 170px)", aspectRatio: "3 / 4" }}>
        {Array.from({ length: 8 }, (_, i) => {
          const shown = progress >= ((i + 1) * 100) / 8;
          const cover = HERO_DISPLAY_COVERS[(i * 3) % HERO_DISPLAY_COVERS.length];
          return (
            <motion.div key={i} initial={false} animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }} transition={{ duration: 0.5, ease: softEase }} className="border-border/30 absolute inset-0 overflow-hidden rounded-2xl border">
              <Image src={cover.src} alt="" width={340} height={453} unoptimized loading="eager" crossOrigin="anonymous" className="h-full w-full object-cover" />
            </motion.div>
          );
        })}
      </div>
      {canSkip && <div className="text-muted-foreground absolute bottom-8 left-6 space-y-3 text-sm sm:left-10">
        <p role="status" className="motion-safe:animate-pulse">{failed ? "部分内容暂未加载成功，请重试。" : "网络较慢，仍在准备首页…"}</p>
        <div className="flex gap-5"><button type="button" onClick={() => window.location.reload()} className="underline underline-offset-4">重新加载</button><button type="button" onClick={onSkip} className="underline underline-offset-4">先进入网页</button></div>
      </div>}
      <p aria-hidden="true" className="text-foreground absolute right-6 bottom-6 text-[clamp(88px,15vw,200px)] leading-none font-medium tracking-tighter tabular-nums sm:right-10 sm:bottom-10">{progress >= 100 ? "100" : progress.toFixed(progress >= 99 ? 2 : 1)}</p>
    </motion.div>
  );
}

export function Hero(): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [loading, setLoading] = useState(true);
  const [settled, setSettled] = useState(0);
  const [graphicsReady, setGraphicsReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [failed, setFailed] = useState(false);
  const onGraphicsReady = useCallback(() => setGraphicsReady(true), []);
  const startupReady = useStartupReadyCount();
  const total = HERO_DISPLAY_COVERS.length + 2 + STARTUP_SECTIONS;
  const revealed = prefersReducedMotion || !loading;

  useEffect(() => {
    let cancelled = false;
    const done = () => { if (!cancelled) setSettled(count => count + 1); };
    const images = HERO_DISPLAY_COVERS.map(cover => {
      const image = new window.Image();
      image.crossOrigin = "anonymous";
      image.fetchPriority = "high";
      image.src = cover.src;
      image.decode().then(done, () => { if (!cancelled) setFailed(true); });
      return image;
    });
    document.fonts.ready.then(done);
    const checkViewport = () => {
      const rect = heroRef.current?.getBoundingClientRect();
      if (rect && (rect.bottom <= 0 || rect.top >= window.innerHeight)) setGraphicsReady(true);
    };
    window.addEventListener("scroll", checkViewport, { passive: true });
    const viewportCheck = window.setTimeout(checkViewport, 100);
    const escape = window.setTimeout(() => setCanSkip(true), 8000);
    return () => { cancelled = true; window.clearTimeout(escape); window.clearTimeout(viewportCheck); window.removeEventListener("scroll", checkViewport); images.forEach(image => { image.onload = null; image.onerror = null; }); };
  }, []);

  const readiness = useRef(0);
  useEffect(() => { readiness.current = (settled + Number(graphicsReady) + startupReady) / total; }, [settled, graphicsReady, startupReady, total]);
  useEffect(() => {
    if (revealed) return;
    const started = performance.now();
    // Estimate continues moving, but 100 means the homepage was actually prepared.
    // In particular, no timer may declare a still-buffering Safari video ready.
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - started;
      if (readiness.current >= 1) {
        setProgress(100);
        return;
      }
      const target = Math.max(readiness.current * 94, 99 * elapsed / (elapsed + 8000));
      setProgress(value => Math.min(99.99, Math.max(value + 0.02, value + (target - value) * 0.12)));
    }, 100);
    return () => window.clearInterval(timer);
  }, [revealed]);

  useEffect(() => {
    if (prefersReducedMotion) { markIntroDone(); return; }
    if (!loading || progress < 100) return;
    const timer = window.setTimeout(() => setLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, [progress, loading, prefersReducedMotion]);

  useEffect(() => {
    if (revealed) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = overflow; };
  }, [revealed]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const scrollFade = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  return (
    <section
      ref={heroRef}
      className="relative flex h-svh min-h-[800px] items-center justify-center"
    >
      <motion.div
        style={{ opacity: prefersReducedMotion ? 1 : scrollFade }}
        className="absolute inset-0 flex flex-col items-center pt-28 sm:pt-32"
      >
        <div className="absolute inset-x-0 bottom-0 h-[50%] min-h-[400px]">
          <AlbumRail
            items={HERO_DISPLAY_COVERS}
            paused={!revealed}
            onReady={onGraphicsReady}
            startIndex={2}
            aspect={3 / 4}
            size={0.9}
            maxCardWidthShare={0.41}
            spread={0.64}
            fan={7}
            turn={15}
            visible={3}
            vinyl={false}
            controls={false}
            captions={false}
            interval={1.5}
            waitForMotionEnd={false}
            transitionResponse={0.72}
            transitionDamping={1}
            pauseOnHover={false}
            wheel={false}
            ariaLabel="年度故事封面，自动循环，可左右拖动或用方向键切换。"
          />
        </div>

        <div className="relative z-10 flex w-full max-w-[1280px] flex-col items-center px-6 text-center">
          <p className="text-muted-foreground text-sm font-medium tracking-wider">有迹 · AI 年度总结生成平台</p>
          <h1 className={`text-foreground mt-5 ${styles.title}`}>
            <span className={styles.titlePrefix}>这一年的故事，</span>
            <span className={styles.titleFinal}>
              <span className={styles.titleArtwork}><span className="sr-only">有迹可循</span></span>
              <span>。</span>
            </span>
          </h1>
          <p className="text-muted-foreground mt-6 max-w-3xl text-base leading-relaxed">
            从 App 年度数据出发，AI 协同完成文案、视觉设计、交互页面与视频制作。<br />覆盖多种业务场景与设计风格，高效交付高品质年度总结。
          </p>
          <div className="mt-9 flex items-center gap-3">
            <MagneticLink
              href="#works"
              reduce={prefersReducedMotion}
              className="focus-ring bg-foreground text-background inline-flex h-13 items-center rounded-full px-5 text-sm font-medium whitespace-nowrap sm:px-8 transition-opacity hover:opacity-85"
            >
              体验完整案例
            </MagneticLink>
            <a
              href="#gallery"
              className="focus-ring bg-background text-foreground border-border hover:bg-muted inline-flex h-13 items-center rounded-full border px-8 text-sm font-medium transition-colors"
            >
              浏览年度模板
            </a>
          </div>
        </div>
      </motion.div>
      <AnimatePresence onExitComplete={markIntroDone}>
        {!revealed && <IntroLoader key="intro" progress={progress} canSkip={canSkip} failed={failed} onSkip={() => {
          // A click is a genuine playback gesture when Safari blocks autoplay.
          void document.querySelector<HTMLVideoElement>("video[data-rail-motion][src]")?.play().catch(() => {});
          setLoading(false);
        }} />}
      </AnimatePresence>
    </section>
  );
}
