"use client";

import { assetPath } from "@/lib/asset-path";
import { useIntroDone } from "@/lib/intro";
import { usePrepareBackground, useWebKit } from "@/lib/loading-policy";
import { decodeImages, markStartupReady, markStartupPending } from "@/lib/startup-readiness";

import { SectionHeading } from "@/components/section-heading";
import { scrollByInput, scrollToPosition, settleOuterScroll } from "@/components/smooth-scroll";
import { useIsDesktop, useReducedMotion } from "@/lib/motion";
import { BadgeCheck, ChevronLeft, ChevronRight, Smartphone } from "lucide-react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useInView,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import styles from "./app-showcase.module.css";
import Image from "next/image";

type Step = {
  title: string;
  body: string;
};

const CASES = [
  { title: "如流 · 年度回忆", body: "用年度协作数据，回顾这一年的工作与连接。", logo: assetPath("/little-prince/assets/ruliu-logo.png"), brand: "如流", src: assetPath("/little-prince/index.html"), label: "小王子年度回忆互动 HTML", background: `url(${assetPath("/showcase/little-prince-background.webp")})` },
  { title: "百度 · 搜索年度报告", body: "从搜索足迹出发，回顾用户一年的兴趣与探索。", logo: assetPath("/baidu-report/assets/baidu-horizontal-light.svg"), brand: "百度", src: assetPath("/baidu-report/index.html"), label: "百度搜索年度报告互动 HTML", background: `url(${assetPath("/showcase/baidu-background-v2.webp")})` },
  { title: "千千静听 · 年度听歌报告", body: "用听歌数据，生成用户专属音乐年度报告。", logo: assetPath("/qianqian-report/assets/ttplayer-logo.png"), brand: "千千静听", src: assetPath("/qianqian-report/index.html"), label: "千千静听年度听歌报告互动 HTML", background: `linear-gradient(90deg, rgba(0, 0, 0, .86), rgba(0, 0, 0, .6) 50%, rgba(0, 0, 0, .86)), url(${assetPath("/qianqian-report/assets/background-01.webp")})` },
  { title: "百度地图 · 年度足迹", body: "用出行数据，回顾用户这一年走过的路。", logo: assetPath("/map-footprints/assets/baidu-map-vi-reversed.png"), brand: "百度地图", src: assetPath("/map-footprints/index.html"), label: "百度地图年度足迹互动 HTML", background: `linear-gradient(90deg, rgba(4, 14, 29, .92), rgba(4, 25, 47, .72) 50%, rgba(4, 14, 29, .92)), url(${assetPath("/map-footprints/assets/cover-cars-distant-r3.webp")})` },
];

const STEPS: Step[] = CASES.map(({ title, body }) => ({ title, body }));
const STEP_COUNT = STEPS.length;
const SEGMENT = 1 / STEP_COUNT;
const CASE_TRANSITION = { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const };
const SWITCH_MARGIN = 0.012;
const CASE_SCROLL_VH = 120;
let outerWheelAt = -Infinity;
const WHEEL_GESTURE_GAP = 140;
const CASE_WHEEL_QUIET = 220;
let caseBoundaryWheelAt = -Infinity;

type DemoWindow = Window & {
  RecapMotion?: { pause: () => void; play: () => void; state?: () => { current: number; loading: boolean; transition: unknown } };
  PAINT_MODEL?: { pages: string[] };
  RecapArtwork?: { isReady: (index: number) => boolean };
  VideoStory?: { update: () => void; setActive?: (active: boolean) => void; prepareCover?: () => Promise<unknown> };
  RecapVideo?: { prepare: (id: string) => Promise<unknown>; waitForFrame: () => Promise<unknown> };
  QianqianVideo?: { prepareCover: () => Promise<unknown> };
  RecapMusic?: { setActive: (active: boolean) => void };
  MapReportVideo?: { setActive: (active: boolean) => void; prepareCover?: () => void };
};

function DemoScreen({ index, active, onCaseChange }: { index: number; active: boolean; onCaseChange: (index: number) => void }): ReactNode {
  const frame = useRef<HTMLIFrameElement>(null);
  const clearInteraction = useRef<() => void>(() => {});
  const advanceCase = useRef(onCaseChange);
  useEffect(() => { advanceCase.current = onCaseChange; }, [onCaseChange]);
  const [loaded, setLoaded] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const introDone = useIntroDone();
  const prepareBackground = usePrepareBackground();
  const webkit = useWebKit();
  const isInView = useInView(frame, { amount: 0.25 });
  const syncPlayback = () => {
    const child = frame.current?.contentWindow as DemoWindow | null;
    if (!child || !frame.current?.contentDocument) return;
    const visible = introDone && active && isInView && !document.hidden;
    child.RecapMusic?.setActive(visible);
    child.MapReportVideo?.setActive(visible);
    child.VideoStory?.setActive?.(visible);
    if (visible) {
      child.RecapMotion?.play();
      child.VideoStory?.update();
    } else {
      child.RecapMotion?.pause();
      child.document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => media.pause());
    }
  };
  // Keep visited cases, but let WebKit load only the visible active document.
  // Four hidden reports otherwise compete with the current video on one connection.
  useEffect(() => {
    if (!prepareBackground || webkit && (!active || !isInView)) return;
    const timer = window.requestAnimationFrame(() => setLoaded(true));
    return () => window.cancelAnimationFrame(timer);
  }, [prepareBackground, webkit, active, isInView]);
  const onPlaybackChange = useEffectEvent(syncPlayback);
  useEffect(() => {
    const timer = window.setTimeout(() => onPlaybackChange(), 0);
    return () => window.clearTimeout(timer);
  }, [active, isInView, loaded, introDone]);
  useEffect(() => {
    const resume = () => onPlaybackChange();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    return () => { document.removeEventListener("visibilitychange", resume); window.removeEventListener("online", resume); };
  }, []);
  useEffect(() => () => clearInteraction.current(), []);
  const connectInteraction = () => {
    clearInteraction.current();
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    let pointerStart = { x: 0, y: 0 };
    let dragged = false;
    let pointerCanAdvance = false;
    let touchStart: { x: number; y: number; canAdvance: boolean } | null = null;
    let boundaryNavigating = false;
    let insideWheelAt = -Infinity;
    let wheelCanAdvance = false;
    let wheelAmount = 0;
    const canControl = () => !frame.current?.closest("[inert]") && !doc.querySelector("dialog[open]");
    const isComplete = () => {
      const child = frame.current?.contentWindow as DemoWindow | null;
      const recap = child?.RecapMotion?.state?.();
      if (recap && child?.PAINT_MODEL) {
        return recap.current === child.PAINT_MODEL.pages.length - 1 && !recap.loading && !recap.transition;
      }
      if (doc.querySelector('#story[aria-busy="true"]')) return false;
      const pages = doc.querySelectorAll<HTMLElement>(".story-page, #design > .scene, .design > .page");
      const last = pages[pages.length - 1];
      return !!last && !last.hidden && !last.classList.contains("is-entering") && last.getAttribute("aria-current") !== "false";
    };
    const isControl = (target: EventTarget | null) => (target as Element | null)?.closest?.("button, a, input, textarea, select, [contenteditable]");
    const nextCase = () => {
      if (boundaryNavigating || index >= CASES.length - 1 || !canControl() || !isComplete()) return false;
      boundaryNavigating = true;
      settleOuterScroll();
      advanceCase.current(index + 1);
      return true;
    };
    const stopInput = (event: Event) => { event.preventDefault(); event.stopImmediatePropagation(); };
    const startPointer = (event: PointerEvent) => {
      settleOuterScroll();
      pointerStart = { x: event.clientX, y: event.clientY };
      dragged = false;
      pointerCanAdvance = canControl() && isComplete() && !isControl(event.target);
    };
    const movePointer = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 12) dragged = true;
    };
    const cancelPointer = () => { dragged = true; pointerCanAdvance = false; };
    const endPointer = (event: PointerEvent) => {
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      if (pointerCanAdvance && dy < -45 && Math.abs(dy) > Math.abs(dx) * 1.2 && nextCase()) {
        dragged = true;
        stopInput(event);
      }
      pointerCanAdvance = false;
    };
    const startTouch = (event: TouchEvent) => {
      touchStart = event.touches.length === 1 ? {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        canAdvance: canControl() && isComplete() && !isControl(event.target),
      } : null;
    };
    const endTouch = (event: TouchEvent) => {
      const start = touchStart;
      touchStart = null;
      if (!start || event.touches.length || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      if (start.canAdvance && dy < -45 && Math.abs(dy) > Math.abs(dx) * 1.2 && nextCase()) {
        dragged = true;
        stopInput(event);
      }
    };
    const cancelTouch = () => { touchStart = null; };
    const routeWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const now = performance.now();
      // Momentum from the completed case must not turn a page in the next case.
      if (now - caseBoundaryWheelAt < CASE_WHEEL_QUIET) {
        caseBoundaryWheelAt = now;
        stopInput(event);
        return;
      }
      if (now - outerWheelAt < WHEEL_GESTURE_GAP) {
        stopInput(event);
        outerWheelAt = now;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        scrollByInput(event.deltaY * unit);
        return;
      }
      settleOuterScroll();
      if (now - insideWheelAt > CASE_WHEEL_QUIET) {
        wheelCanAdvance = canControl() && isComplete();
        wheelAmount = 0;
      }
      insideWheelAt = now;
      if (event.deltaY <= 0 || !wheelCanAdvance || index >= CASES.length - 1 || !canControl()) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      wheelAmount += event.deltaY * unit;
      if (wheelAmount >= 45 && nextCase()) {
        caseBoundaryWheelAt = now;
        stopInput(event);
      }
    };
    const advanceOnTap = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (dragged || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (!target?.closest || frame.current?.closest("[inert]") || doc.querySelector("dialog[open]")) return;
      if (target.closest("button, a, input, label, textarea, select, summary, [role=button], [role=link], [contenteditable]")) return;
      // Reuse each story's navigation so taps follow its existing transition and boundary rules.
      doc.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    };
    doc.addEventListener("pointerdown", startPointer, true);
    doc.addEventListener("pointermove", movePointer, true);
    doc.addEventListener("pointercancel", cancelPointer, true);
    doc.addEventListener("pointerup", endPointer, true);
    doc.addEventListener("touchstart", startTouch, { capture: true, passive: true });
    doc.addEventListener("touchend", endTouch, { capture: true, passive: false });
    doc.addEventListener("touchcancel", cancelTouch, true);
    doc.addEventListener("click", advanceOnTap);
    doc.addEventListener("wheel", routeWheel, { capture: true, passive: false });
    clearInteraction.current = () => {
      doc.removeEventListener("pointerdown", startPointer, true);
      doc.removeEventListener("pointermove", movePointer, true);
      doc.removeEventListener("pointercancel", cancelPointer, true);
      doc.removeEventListener("pointerup", endPointer, true);
      doc.removeEventListener("touchstart", startTouch, true);
      doc.removeEventListener("touchend", endTouch, true);
      doc.removeEventListener("touchcancel", cancelTouch, true);
      doc.removeEventListener("click", advanceOnTap);
      doc.removeEventListener("wheel", routeWheel, true);
    };
  };
  const onFrameLoad = () => {
    const child = frame.current?.contentWindow as DemoWindow | null;
    if (!child || !frame.current?.contentDocument || child.location.href === "about:blank") return;
    syncPlayback();
    connectInteraction();
    void child.VideoStory?.prepareCover?.();
    child.MapReportVideo?.prepareCover?.();
    void child.QianqianVideo?.prepareCover();
  };
  const onDocumentReady = useEffectEvent(onFrameLoad);
  // Bind at DOM readiness: the load event can wait indefinitely for slow media.
  // Recheck on every mount/reload, including returning to a previously unloaded case.
  useEffect(() => {
    if (!loaded) return;
    markStartupPending(`case-${index}`);
    let connected: Document | null = null;
    let cancelled = false;
    let decoding = false;
    const warming = new Set<HTMLVideoElement>();
    const check = () => {
      const child = frame.current?.contentWindow as DemoWindow | null;
      const doc = frame.current?.contentDocument;
      if (!doc || !child || child.location.href === "about:blank" || doc.readyState === "loading") return;
      if (connected !== doc) { connected = doc; onDocumentReady(); }
      const page = doc.querySelector<HTMLElement>("#cover, .story-page:not([hidden]), .scene:not([hidden]), .page:not([hidden])");
      const image = page?.querySelector<HTMLImageElement>(".backdrop, .artwork, .background");
      const artwork = page ? [...page.querySelectorAll<HTMLImageElement>("img")].filter(item => item.loading !== "lazy") : [];
      const artworkReady = artwork.every(item => item.complete && item.naturalWidth > 0) &&
        (index !== 0 || !child.RecapArtwork || child.RecapArtwork.isReady(0));
      const pageVisible = page && !page.classList.contains("is-entering") && Number(child.getComputedStyle(page).opacity) > 0;
      const coverVideo = page?.querySelector<HTMLVideoElement>("video.scene-video") ?? doc.querySelector<HTMLVideoElement>(".model-decoders video");
      const needsVideo = !child.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (needsVideo && (!coverVideo || coverVideo.readyState < 2)) {
        // Safari may only fetch metadata for an offscreen paused video. A short
        // muted play prepares the decoder; inactive cases are paused immediately.
        if (coverVideo?.getAttribute("src") && !warming.has(coverVideo)) {
          warming.add(coverVideo);
          coverVideo.muted = true;
          void coverVideo.play().then(() => onPlaybackChange()).catch(() => {}).finally(() => warming.delete(coverVideo));
        }
        return;
      }
      if (!decoding && pageVisible && image?.complete && image.naturalWidth > 0 && artworkReady && (index === 0 || doc.fonts.status === "loaded")) {
        decoding = true;
        void Promise.all(artwork.map(item => item.decode())).then(() => {
          if (cancelled || frame.current?.contentDocument !== doc) return;
          onPlaybackChange();
          // Readiness here means decoded content. Waiting for an offscreen iframe
          // animation frame would deadlock Safari's visibility-based scheduling.
          setFrameReady(true);
          markStartupReady(`case-${index}`);
          window.clearInterval(timer);
        }).catch(() => { decoding = false; });
      }
    };
    const timer = window.setInterval(check, 250);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      markStartupPending(`case-${index}`);
    };
  }, [loaded, index]);
  return (
    <motion.div
      className="absolute inset-0"
      data-demo-case={index}
      aria-hidden={!active}
      inert={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={CASE_TRANSITION}
      style={{ pointerEvents: active ? "auto" : "none", zIndex: active ? 1 : 0 }}
    >
      <iframe
        ref={frame}
        src={loaded ? CASES[index].src : undefined}
        title={CASES[index].label}
        className="absolute inset-0 h-full w-full border-0 bg-[#0a1b4a]"
        loading="eager"
        allow="autoplay; fullscreen"
        onLoad={onFrameLoad}
      />
      {!frameReady && <div data-case-loading className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0a1b4a] text-white" role="status">
        <span className="size-6 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
        <p className="text-sm">正在准备案例…</p>
      </div>}
    </motion.div>
  );
}

function ShowcaseBackdrop({ active = true, index = 0 }: { active?: boolean; index?: number }): ReactNode {
  const backdropRef = useRef<HTMLDivElement>(null);
  const nearViewport = useInView(backdropRef, { margin: "200px" });
  const webkit = useWebKit();
  const reduce = useReducedMotion();
  const prepareBackground = usePrepareBackground();
  return (
    <motion.div
      ref={backdropRef}
      aria-hidden="true"
      data-showcase-backdrop
      data-backdrop-case={index}
      className={styles.backdrop}
      style={{ backgroundImage: prepareBackground && (!webkit || active && nearViewport) ? CASES[index].background : undefined }}
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={reduce ? { duration: 0 } : CASE_TRANSITION}
    />
  );
}

function ShowcaseNote(): ReactNode {
  return <p className={styles.demoNote}>* 以上为模拟案例，示例数据仅用于展示设计与交互效果。</p>;
}

const ASIDE_COPY = [
  { title: "小王子 · 年度回忆", body: "将消息互动、协作关系与年度高光融入小王子的旅程，通过油画场景与连续转场，呈现一份有温度的工作年度总结。" },
  { title: "这一年，你都在好奇什么", body: "结合搜索足迹、年度热点与专属关键词，以轻松鲜活的视觉风格，将用户的搜索记录串联成个性化年度报告。" },
  { title: "这一年的声音，都在这里", body: "通过黑胶唱片、音乐频谱与节奏化排版，呈现听歌时长、年度歌手、热门歌曲及四季歌单，生成专属年度音乐人格。" },
  { title: "每一次出发，都有迹可循", body: "将年度里程、到访城市与旅途高光转化为可视化足迹，结合个性化出行标签，呈现用户的年度出行故事。" },
];

const ASIDES: ReactNode[] = ASIDE_COPY.map(({ title, body }) => (
  <div key={title} className={styles.asideContent}>
    <div className={`${styles.asideCard} border-border bg-background flex items-start gap-3 rounded-2xl border p-5 shadow-sm`}>
      <BadgeCheck className="text-foreground mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="text-foreground text-base font-medium">{title}</p>
        <p className={`${styles.asideDescription} text-muted-foreground mt-2 text-sm leading-relaxed`}>{body}</p>
      </div>
    </div>
    <span className={`${styles.interactionHint} border-border bg-background inline-flex items-center rounded-2xl border`}>
      <Smartphone className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span className={styles.hintText}>点击或上滑手机页面，体验完整年度报告。</span>
    </span>
  </div>
));

function PhoneFrame({ children, pinned = false }: { children: ReactNode; pinned?: boolean }): ReactNode {
  const phone = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    let touching = false;

    const updateInteraction = () => {
      const element = phone.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const visibleHeight = Math.max(0, Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0));
      const phoneVisible = visibleHeight >= Math.min(rect.height, viewportHeight - 96) - 1;
      const stage = element.closest("[data-showcase-stage]")?.getBoundingClientRect();
      const stageReady = !pinned || !!stage && stage.top <= 1 && stage.bottom >= viewportHeight - 1;
      setInteractive(!touching && phoneVisible && stageReady);
    };
    const trackOuterWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) outerWheelAt = performance.now();
    };
    const startTouch = () => { touching = true; updateInteraction(); };
    const endTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      updateInteraction();
    };
    const observer = new ResizeObserver(updateInteraction);
    if (phone.current) observer.observe(phone.current);
    window.addEventListener("scroll", updateInteraction, { passive: true });
    window.addEventListener("wheel", trackOuterWheel, { passive: true });
    window.addEventListener("resize", updateInteraction);
    window.addEventListener("touchstart", startTouch, { passive: true });
    window.addEventListener("touchend", endTouch, { passive: true });
    window.addEventListener("touchcancel", endTouch, { passive: true });
    updateInteraction();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateInteraction);
      window.removeEventListener("wheel", trackOuterWheel);
      window.removeEventListener("resize", updateInteraction);
      window.removeEventListener("touchstart", startTouch);
      window.removeEventListener("touchend", endTouch);
      window.removeEventListener("touchcancel", endTouch);
    };
  }, [pinned]);

  return (
    <div ref={phone} data-phone-interactive={interactive} className="border-border bg-background w-[min(340px,calc(100vw-40px))] rounded-[44px] border p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] sm:w-[min(380px,42svh)]">
      <div className="bg-muted relative aspect-[9/19] w-full overflow-hidden rounded-[36px]">
        <div className="absolute inset-0" inert={!interactive}>{children}</div>
        {!interactive && <div className="absolute inset-0 z-30" aria-hidden="true" />}
        <div
          className="pointer-events-none absolute top-2.5 left-1/2 z-20 h-[22px] w-[76px] -translate-x-1/2 rounded-full bg-black"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function StepText({
  active,
  index,
  step,
  onCaseChange,
}: {
  active: boolean;
  index: number;
  step: Step;
  onCaseChange: (index: number) => void;
}): ReactNode {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: active ? 0 : 8 }}
      transition={CASE_TRANSITION}
      aria-hidden={!active}
      inert={!active}
      style={{ pointerEvents: active ? "auto" : "none" }}
      data-case-copy={index}
      className={`${styles.leftCopy} absolute inset-0`}
    >
      <div className={styles.brandFrame}>
        <Image src={CASES[index].logo} alt={CASES[index].brand} width={index === 0 ? 246 : 135} height={index === 0 ? 84 : 34} unoptimized className={`${styles.caseLogo} ${index === 0 ? styles.ruliuLogo : ""}`} />
      </div>
      <h3 className={`${styles.caseTitle} text-foreground text-3xl font-medium tracking-tight xl:text-4xl`}>
        {step.title}
      </h3>
      <p className={`${styles.caseDescription} text-muted-foreground mt-4 max-w-sm text-base leading-relaxed`}>
        {step.body}
      </p>
      <div data-case-number={index} className="mt-6 flex items-center gap-4">
        <span className="text-foreground font-mono text-xs font-medium">
          0{index + 1}
        </span>
        <motion.span
          style={{ originX: 0 }}
          initial={false}
          animate={{ scaleX: active ? 1 : 0 }}
          transition={CASE_TRANSITION}
          className="bg-foreground block h-px w-12"
        />
      </div>
      <nav className={styles.caseControls} aria-label="切换案例">
        <button type="button" className={styles.caseControl} aria-label="上一个案例" disabled={index === 0} onClick={() => onCaseChange(index - 1)}>
          <ChevronLeft size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" className={styles.caseControl} aria-label="下一个案例" disabled={index === STEP_COUNT - 1} onClick={() => onCaseChange(index + 1)}>
          <ChevronRight size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </nav>
    </motion.div>
  );
}

function StepAside({
  active,
  index,
  children,
}: {
  active: boolean;
  index: number;
  children: ReactNode;
}): ReactNode {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: active ? 0 : 8 }}
      transition={CASE_TRANSITION}
      aria-hidden="true"
      data-case-aside={index}
      className={`${styles.sideAside} absolute inset-0`}
    >
      {children}
    </motion.div>
  );
}

function SegmentTick({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: number;
}): ReactNode {
  const fill = useTransform(
    progress,
    [index * SEGMENT, (index + 1) * SEGMENT],
    [0, 1]
  );

  return (
    <span className="bg-border h-[3px] w-9 overflow-hidden rounded-full">
      <motion.span
        style={{ scaleX: fill, originX: 0 }}
        className="bg-foreground block h-full w-full"
      />
    </span>
  );
}

export function AppShowcase(): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activeCase, setActiveCase] = useState(0);
  const webkit = useWebKit();
  const prepareBackground = usePrepareBackground();
  useEffect(() => {
    if (!prepareBackground || webkit) return;
    let cancelled = false;
    const sources = CASES.flatMap(item => [item.logo, ...[...item.background.matchAll(/url\(([^)]+)\)/g)].map(match => match[1])]);
    void decodeImages(sources).then(() => { if (!cancelled) markStartupReady("showcase"); }).catch(() => {});
    return () => { cancelled = true; markStartupPending("showcase"); };
  }, [prepareBackground, webkit]);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActiveCase((current) => {
      if (value >= (current + 1) * SEGMENT + SWITCH_MARGIN || value < current * SEGMENT - SWITCH_MARGIN) {
        return Math.max(0, Math.min(STEP_COUNT - 1, Math.floor(value * STEP_COUNT)));
      }
      return current;
    });
  });

  const pinned = isDesktop && !prefersReducedMotion;

  const changeCase = (index: number) => {
    const wrapper = wrapperRef.current;
    if (index < 0 || index >= STEP_COUNT) return;
    if (!pinned) {
      const phone = document.querySelector<HTMLElement>(`[data-mobile-case="${index}"] [data-phone-interactive]`);
      if (phone) {
        const bounds = phone.getBoundingClientRect();
        scrollToPosition(window.scrollY + bounds.top - Math.max(88, (window.innerHeight - bounds.height) / 2));
      }
      return;
    }
    if (!wrapper) return;
    const start = window.scrollY + wrapper.getBoundingClientRect().top;
    const distance = wrapper.offsetHeight - window.innerHeight;
    scrollToPosition(start + distance * (index + 0.5) * SEGMENT);
  };

  return (
    <section id="how-it-works" className="scroll-mt-24 pb-24 sm:pb-32">
      <div className={styles.intro}>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <SectionHeading
          wide
          align="center"
          title={<>不同 App 的年度数据，<br />如何变成专属年度故事？</>}
          description="通过完整交互案例，体验不同业务场景下的年度总结设计、数据表达与动态交互效果。"
        />
      </div>
      </div>

      {pinned ? (
        <div id="works" ref={wrapperRef} className="relative" style={{ height: `${100 + STEP_COUNT * CASE_SCROLL_VH}svh` }}>
          <div data-showcase-stage className={`${styles.stage} sticky top-0 flex h-svh items-center overflow-hidden`}>
            {CASES.map((item, index) => <ShowcaseBackdrop key={item.src} active={activeCase === index} index={index} />)}
            <div className={`${styles.content} mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-x-16 px-10`}>
              <div className="relative h-[340px]">
                {STEPS.map((step, i) => (
                  <StepText
                    key={step.title}
                    active={activeCase === i}
                    index={i}
                    step={step}
                    onCaseChange={changeCase}
                  />
                ))}
              </div>

              <div className="relative">
                <div className="relative z-10 flex translate-y-6 flex-col items-center gap-7" data-phone-group>
                  <PhoneFrame pinned>
                    {CASES.map((item, index) => <DemoScreen key={item.src} index={index} active={activeCase === index} onCaseChange={changeCase} />)}
                  </PhoneFrame>
                  <div className="flex items-center gap-2" aria-hidden="true">
                    {STEPS.map((step, i) => (
                      <SegmentTick
                        key={step.title}
                        progress={scrollYProgress}
                        index={i}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative h-[340px]">
                {ASIDES.map((aside, i) => (
                  <StepAside
                    key={STEPS[i]?.title}
                    active={activeCase === i}
                    index={i}
                  >
                    {aside}
                  </StepAside>
                ))}
              </div>
            </div>
            <ShowcaseNote />
          </div>
        </div>
      ) : (
        <div id="works" className="mx-auto mt-14 flex max-w-[1440px] scroll-mt-24 flex-col gap-16 px-5 sm:px-8 lg:px-10">
          {CASES.map((item, index) => (
            <div key={item.src} data-mobile-case={index}>
              <p className="text-muted-foreground font-mono text-sm">0{index + 1}</p>
              <h3 className="mt-4 text-3xl font-medium">{item.title}</h3>
              <p className="text-muted-foreground mt-4 text-base leading-relaxed">{item.body}</p>
              <div className={`${styles.stage} ${styles.mobileStage} mt-8 flex justify-center`}>
                <ShowcaseBackdrop index={index} />
                <div className={styles.content}>
                  <PhoneFrame><DemoScreen index={index} active onCaseChange={changeCase} /></PhoneFrame>
                </div>
                <ShowcaseNote />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
