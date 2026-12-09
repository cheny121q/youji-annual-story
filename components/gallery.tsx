"use client";

import { assetPath } from "@/lib/asset-path";
import { decodeImages, markStartupReady, markStartupPending } from "@/lib/startup-readiness";
import { usePrepareBackground, useWebKit } from "@/lib/loading-policy";

import type { AlbumRailItem } from "@/components/album-rail";
import { HERO_COVERS } from "@/components/hero";
import { SectionHeading } from "@/components/section-heading";
import { useReducedMotion } from "@/lib/motion";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./gallery.module.css";

const CAPTIONS: Record<string, string> = {
  "wealth-report.webp": "呈现年度收支、储蓄与财富变化，回顾这一年的财务收获。",
  "map-footprints.webp": "呈现年度出行里程、到访城市与旅途高光。",
  "little-prince.webp": "回顾年度协作、消息互动与共同完成的工作。",
  "baidu-search.webp": "回顾年度搜索足迹、兴趣关键词与探索发现。",
  "cinema-report.webp": "回顾观影时长、喜爱影片与年度观影偏好。",
  "music-report.webp": "回顾年度听歌记录、音乐偏好与专属歌单。",
  "ip-companions.webp": "回顾与 AI 搭子一起学习、创作和交流的精彩时刻。",
};

type Shot = AlbumRailItem & { poster: string; caption: string };
const COVERS: AlbumRailItem[] = HERO_COVERS;
const ROW_A: Shot[] = COVERS.map((cover) => {
  const file = cover.src.split("/").pop()!;
  return {
    ...cover,
    poster: assetPath(`/album-covers/gallery/${file.replace(/\.[^.]+$/, ".webp")}`),
    caption: CAPTIONS[file] ?? cover.title ?? cover.alt,
  };
});
const MUSIC_BEAT_SHOT: Shot = {
  src: assetPath("/album-covers/music-beat-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/music-beat-report-r1.webp"),
  title: "音乐 · 年度听歌报告",
  alt: "2026年度听歌报告，黑胶唱片与彩色节拍器",
  caption: "以复古电子音乐风格，呈现听歌时长、热门歌曲与音乐人格。",
  motion: { src: assetPath("/album-covers/music-beat-report-titled-r1.mp4"), posterHasTitle: true },
};
const READING_SHOT: Shot = {
  src: assetPath("/album-covers/reading-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/reading-report-r1.webp"),
  title: "阅读 · 年度报告",
  alt: "2026年度阅读报告，走进书页中的世界",
  caption: "回顾阅读时长、读过的书与年度阅读偏好。",
  motion: { src: assetPath("/album-covers/reading-report-titled-r1.mp4"), posterHasTitle: true },
};
const TRAVEL_SHOT: Shot = {
  src: assetPath("/album-covers/travel-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/travel-report-r1.webp"),
  title: "旅行 · 年度报告",
  alt: "2026年度旅行报告，海岸列车与复古旅行手账",
  caption: "用旅行照片、目的地与行程记录，生成年度旅行手账。",
  motion: { src: assetPath("/album-covers/travel-report-titled-r1.mp4"), posterHasTitle: true },
};
const DESIGN_SHOT: Shot = {
  src: assetPath("/album-covers/design-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/design-report-r1.webp"),
  title: "设计 · 年度报告",
  alt: "2026年度设计报告，彩色渐变与设计工具",
  caption: "回顾设计作品、创作成果与年度灵感。",
  motion: { src: assetPath("/album-covers/design-report-titled-r2.mp4"), posterHasTitle: true },
};
const LEARNING_SHOT: Shot = {
  src: assetPath("/album-covers/learning-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/learning-report-r1.webp"),
  title: "学习 · 年度报告",
  alt: "2026年度学习报告，蓝色小书与铅笔上的成长旅程",
  caption: "回顾学习时长、知识积累与年度成长。",
  motion: { src: assetPath("/album-covers/learning-report-titled-r1.mp4"), posterHasTitle: true },
};
const LIFE_SHOT: Shot = {
  src: assetPath("/album-covers/life-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/life-report-r1.webp"),
  title: "生活 · 年度报告",
  alt: "2026年度生活报告，小猫的日常照片手账",
  caption: "以生活相册的形式，收藏一年的日常与美好时刻。",
  motion: { src: assetPath("/album-covers/life-report-titled-r1.mp4"), posterHasTitle: true },
};
const SPORTS_SHOT: Shot = {
  src: assetPath("/album-covers/sports-report-r1.webp"),
  poster: assetPath("/album-covers/gallery/sports-report-r1.webp"),
  title: "运动 · 年度报告",
  alt: "2026年度运动报告，奔跑、骑行与球场上的活力瞬间",
  caption: "回顾运动次数、运动时长与年度运动成果。",
  motion: { src: assetPath("/album-covers/sports-report-titled-r1.mp4"), posterHasTitle: true },
};
const ROW_B = [
  MUSIC_BEAT_SHOT,
  READING_SHOT,
  TRAVEL_SHOT,
  DESIGN_SHOT,
  LEARNING_SHOT,
  LIFE_SHOT,
  SPORTS_SHOT,
];
const COPIES = 5;
const SET_FRACTION = 100 / COPIES;
const BASE_SPEED = 0.55;
const MAX_VELOCITY_BOOST = 4;
type Activate = (id: string, active: boolean) => void;

function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

function HoverClip({ shot }: { shot: Shot }): ReactNode {
  const [ready, setReady] = useState(false);
  const [titleReady, setTitleReady] = useState(!shot.motion?.title);
  const video = useRef<HTMLVideoElement>(null);
  const media = shot.motion!;
  const title = media.title;

  useEffect(() => {
    const element = video.current;
    return () => { element?.pause(); };
  }, []);

  return (
    <div className={styles.clip} style={{ opacity: ready && titleReady ? 1 : 0 }} aria-hidden="true">
      <video
        ref={video}
        src={media.src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onLoadedData={() => setReady(true)}
        onError={() => setReady(false)}
        className={styles.video}
        style={{ objectPosition: `50% ${(media.positionY ?? 0.5) * 100}%` }}
      />
      {title && (
        <Image
          src={title.src}
          alt=""
          width={720}
          height={360}
          unoptimized
          onLoad={() => setTitleReady(true)}
          onError={() => setTitleReady(false)}
          className={styles.title}
          style={{
            left: `${title.x * 100}%`,
            top: `${title.y * 100}%`,
            width: `${title.width * 100}%`,
            "--cover-breathe": 1 + (title.breathe ?? 0),
            "--cover-period": `${title.period ?? 2.6}s`,
          } as CSSProperties}
        />
      )}
    </div>
  );
}

function ShotCard({ shot, id, active, duplicate, onActivate }: {
  shot: Shot; id: string; active: boolean; duplicate: boolean; onActivate: Activate;
}): ReactNode {
  const playable = !!shot.motion && !shot.motion.pending;
  return (
    <figure
      data-gallery-card={id}
      data-cover={shot.title ?? shot.alt}
      data-playing={active && playable}
      aria-hidden={duplicate || undefined}
      tabIndex={duplicate ? -1 : 0}
      aria-label={`${shot.title ?? shot.alt}，动态模板预览`}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") onActivate(id, true); }}
      onPointerLeave={(event) => { if (event.pointerType !== "touch") onActivate(id, false); }}
      onPointerUp={(event) => { if (event.pointerType === "touch") onActivate(id, !active); }}
      onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) onActivate(id, true); }}
      onBlur={() => onActivate(id, false)}
      className="focus-ring mr-5 w-[240px] shrink-0 rounded-2xl outline-none sm:w-[300px]"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
        <Image
          src={shot.poster}
          loading="lazy"
          fetchPriority="low"
          alt={shot.title ?? shot.alt}
          width={600}
          height={800}
          unoptimized
          className="h-full w-full object-cover"
        />
        {active && playable && <HoverClip shot={shot} />}
      </div>
      <figcaption className="text-muted-foreground mt-3 min-h-10 text-xs leading-relaxed">
        “{shot.caption}”
      </figcaption>
    </figure>
  );
}

function MarqueeRow({ shots, direction, row, activeCard, onActivate }: {
  shots: Shot[]; direction: 1 | -1; row: string; activeCard: string | null; onActivate: Activate;
}): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const visible = useInView(rowRef, { margin: "100px 0px" });
  const [copies, setCopies] = useState(COPIES);
  const paused = activeCard !== null;
  // Keep the phase in complete sets so changing the number of invisible copies
  // does not change the visible position or the speed in pixels per second.
  const baseX = useMotionValue(direction === 1 ? -0.5 : 0);
  const directionFactor = useRef<number>(direction);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, MAX_VELOCITY_BOOST], { clamp: false });
  const x = useTransform(baseX, (value) => `${wrap(-1, 0, value) * 100 / copies}%`);

  useEffect(() => {
    const element = rowRef.current;
    if (!element) return;
    const measure = () => {
      const card = element.querySelector<HTMLElement>("figure");
      if (!card) return;
      const setWidth = (card.offsetWidth + 20) * shots.length;
      if (setWidth > 0) setCopies(Math.max(2, Math.ceil(element.clientWidth / setWidth) + 1));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [shots]);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || paused || !visible || document.hidden) return;
    const step = BASE_SPEED / SET_FRACTION * (Math.min(delta, 64) / 1000);
    const boost = velocityFactor.get();
    if (boost < 0) directionFactor.current = -direction;
    else if (boost > 0) directionFactor.current = direction;
    baseX.set(baseX.get() + directionFactor.current * step * (1 + Math.abs(boost)) * -1);
  });

  const cards = (copy: number) => shots.map((shot) => {
    const id = `${row}-${copy}-${shot.src}`;
    return <ShotCard key={id} shot={shot} id={id} active={visible && activeCard === id} duplicate={copy !== 0} onActivate={onActivate} />;
  });

  return (
    <div ref={rowRef} className={prefersReducedMotion ? "overflow-x-auto px-5 sm:px-8 lg:px-10" : "overflow-hidden"}>
      <motion.div
        data-gallery-track={row}
        data-paused={paused}
        style={prefersReducedMotion ? undefined : { x }}
        className="flex w-max"
      >
        {Array.from({ length: prefersReducedMotion ? 1 : copies }, (_, copy) => cards(copy))}
      </motion.div>
    </div>
  );
}

export function Gallery(): ReactNode {
  const sectionRef = useRef<HTMLElement>(null);
  const prepareBackground = usePrepareBackground();
  const webkit = useWebKit();
  const nearViewport = useInView(sectionRef, { margin: "300px" });
  useEffect(() => {
    if (!prepareBackground || webkit && !nearViewport) return;
    let cancelled = false;
    void decodeImages([...ROW_A, ...ROW_B].map(shot => shot.poster)).then(() => {
      if (!cancelled) markStartupReady("gallery");
    }).catch(() => {});
    return () => { cancelled = true; markStartupPending("gallery"); };
  }, [prepareBackground, webkit, nearViewport]);
  const visible = useInView(sectionRef);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const onActivate = useCallback<Activate>((id, active) => {
    setActiveCard((current) => active ? id : current === id ? null : current);
  }, []);

  useEffect(() => {
    const clear = () => { if (document.hidden) setActiveCard(null); };
    document.addEventListener("visibilitychange", clear);
    return () => document.removeEventListener("visibilitychange", clear);
  }, []);

  return (
    <section ref={sectionRef} id="gallery" className="scroll-mt-24 overflow-hidden pb-24 sm:pb-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <SectionHeading
          wide
          title="多种业务场景，多样创意风格。"
          titleClassName="whitespace-nowrap text-[clamp(20px,3.8vw,52px)]"
          description="沉淀高品质年度总结模板，覆盖不同 App 的业务主题与视觉风格，支持快速复用与个性化创作。"
        />
      </div>
      <div className="mt-14 flex flex-col gap-10">
        <MarqueeRow shots={ROW_A} direction={1} row="a" activeCard={visible ? activeCard : null} onActivate={onActivate} />
        <MarqueeRow shots={ROW_B} direction={-1} row="b" activeCard={visible ? activeCard : null} onActivate={onActivate} />
      </div>
    </section>
  );
}
