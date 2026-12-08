"use client";

import { markIntroDone } from "@/lib/intro";
import { PAGE_READY_STEPS, usePageReadyCount } from "@/lib/page-readiness";
import Image from "next/image";
import { assetPath } from "@/lib/asset-path";

import AlbumRail, { type AlbumRailItem } from "@/components/album-rail";
import { MagneticLink } from "@/components/magnetic-link";
import { softEase, useReducedMotion } from "@/lib/motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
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

const IMAGE_COUNT = HERO_COVERS.length;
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

type Ring = {
  /** Radius in vmax units (responsive) */
  radiusVmax: number;
  /** Radius cap in px so rings stop growing on very wide screens */
  radiusMax: number;
  /** Seconds per revolution at rest */
  duration: number;
  count: number;
  phase: number;
};

const RINGS: Ring[] = [
  { radiusVmax: 20, radiusMax: 280, duration: 50, count: 9, phase: 0 },
  { radiusVmax: 38.5, radiusMax: 580, duration: 85, count: 13, phase: 24 },
  { radiusVmax: 57, radiusMax: 880, duration: 120, count: 17, phase: 42 },
  { radiusVmax: 75.5, radiusMax: 1180, duration: 155, count: 21, phase: 60 },
];

const TILE_MAX_PX = 144;
const TILE_VW = 0.14;
const IMAGE_MAX_PX = 236;
const IMAGE_VW = 0.225;
const PAN_RADIUS = 22;
/** Extra quad padding so the SDF edge anti-aliasing has room */
const TILE_PAD = 2;

/** Center fade mask stops scaling past this width on ultra-wides */
const FIELD_CAP_PX = 1800;
/** Visible dissolve at the bottom of the hero (fraction of section height) */
const BOTTOM_FADE_FRACTION = 0.28;
const BOTTOM_FADE_MAX_PX = 340;

/** Scroll-reactive spin tuning */
const SPEED_DIVISOR = 300; // px/s of scroll velocity per boost unit
const MAX_BOOST = 14; // max extra spin speed at the innermost ring
const BOOST_STAGGER = 0.6; // each outer ring amplifies the boost further
const LAG_BASE = 0.1; // s, response lag of the innermost ring
const LAG_STEP = 0.14; // s, extra lag per ring (staggered ripple)
const STRETCH_BASE = 0.08; // ring spacing stretch at full boost
const STRETCH_STEP = 0.06; // extra stretch per ring (rows separate)

const DEG = Math.PI / 180;

/**
 * Tile shader: SDF rounded rect (anti-aliased edge + 1px border), image
 * sampled in world space so photos stay upright while tiles rotate, and both
 * the center radial fade and bottom edge fade are computed per-pixel here,
 * so no CSS masks or canvas composite passes are needed.
 */
const TILE_VERTEX = /* glsl */ `
  uniform vec2 uQuadSize;
  varying vec2 vLocal;
  varying vec2 vWorld;
  void main() {
    vLocal = position.xy * uQuadSize;
    vec4 world = modelMatrix * vec4(vLocal, 0.0, 1.0);
    vWorld = world.xy;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const TILE_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform vec2 uTileHalf;
  uniform float uRadius;
  uniform vec2 uImgCenter;
  uniform float uImgSize;
  uniform vec4 uBorder;
  uniform vec4 uFade;       // rx, ry, fade center y, unused
  uniform vec2 uBottomFade; // bottom edge y, fade height
  varying vec2 vLocal;
  varying vec2 vWorld;

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float d = sdRoundRect(vLocal, uTileHalf, uRadius);
    float shape = 1.0 - smoothstep(-0.75, 0.75, d);
    if (shape <= 0.001) discard;

    vec2 uv = (vWorld - uImgCenter) / uImgSize + 0.5;
    vec4 tex = texture2D(uMap, uv);
    vec3 rgb = mix(vec3(0.0), tex.rgb, uHasMap);
    float alpha = uHasMap;

    // ~1px border just inside the edge
    float border = (1.0 - smoothstep(0.5, 1.5, abs(d + 1.0))) * uBorder.a;
    rgb = mix(rgb, uBorder.rgb, border);
    alpha = max(alpha, border);

    // center radial fade (piecewise, matches the original CSS gradient)
    vec2 q = vec2(vWorld.x / uFade.x, (vWorld.y - uFade.z) / uFade.y);
    float t = length(q);
    float fade = t < 0.42
      ? mix(0.0, 0.5, clamp((t - 0.24) / 0.18, 0.0, 1.0))
      : t < 0.62
        ? mix(0.5, 0.9, clamp((t - 0.42) / 0.20, 0.0, 1.0))
        : mix(0.9, 1.0, clamp((t - 0.62) / 0.16, 0.0, 1.0));

    // bottom edge fade so tiles never hard-clip mid-page
    float bottom = clamp((vWorld.y - uBottomFade.x) / uBottomFade.y, 0.0, 1.0);

    gl_FragColor = vec4(rgb, shape * alpha * fade * bottom);
  }
`;

type TileUniforms = {
  uMap: { value: THREE.Texture | null };
  uHasMap: { value: number };
  uQuadSize: { value: THREE.Vector2 };
  uTileHalf: { value: THREE.Vector2 };
  uRadius: { value: number };
  uImgCenter: { value: THREE.Vector2 };
  uImgSize: { value: number };
  uBorder: { value: THREE.Vector4 };
  uFade: { value: THREE.Vector4 };
  uBottomFade: { value: THREE.Vector2 };
};

type Tile = {
  ring: number;
  staticAngle: number;
  rounding: number;
  panX: number;
  panY: number;
  img: number;
  uniforms: TileUniforms;
  material: THREE.ShaderMaterial;
};

let colorParser: CanvasRenderingContext2D | null = null;

/** Parses any CSS color (incl. oklch tokens) to normalized RGBA. */
function parseCssColor(color: string): [number, number, number, number] {
  if (!colorParser) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    colorParser = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!colorParser) return [0, 0, 0, 0.15];
  colorParser.clearRect(0, 0, 1, 1);
  colorParser.fillStyle = color;
  colorParser.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = colorParser.getImageData(0, 0, 1, 1).data;
  return [(r ?? 0) / 255, (g ?? 0) / 255, (b ?? 0) / 255, (a ?? 0) / 255];
}

function FieldScene({
  images,
  reduced,
  velocity,
}: {
  images: RefObject<HTMLImageElement[]>;
  reduced: boolean;
  velocity: MotionValue<number>;
}): ReactNode {
  const { size, gl } = useThree();
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const textures = useRef<(THREE.Texture | null)[]>([]);
  const sim = useRef({
    angles: RINGS.map(() => 0),
    boosts: RINGS.map(() => 0),
  });

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    const cache = textures.current;
    return () => {
      cache.forEach((texture) => texture?.dispose());
    };
  }, []);

  const tiles = useMemo<Tile[]>(
    () =>
      RINGS.flatMap((ring, r) =>
        Array.from({ length: ring.count }, (_, i) => {
          const seed = r * 53 + i * 17;
          const panAngle = ((seed * 37) % 360) * DEG;
          const uniforms: TileUniforms = {
            uMap: { value: null },
            uHasMap: { value: 0 },
            uQuadSize: { value: new THREE.Vector2(1, 1) },
            uTileHalf: { value: new THREE.Vector2(1, 1) },
            uRadius: { value: 20 },
            uImgCenter: { value: new THREE.Vector2(0, 0) },
            uImgSize: { value: IMAGE_MAX_PX },
            uBorder: { value: new THREE.Vector4(0, 0, 0, 0.15) },
            uFade: { value: new THREE.Vector4(1, 1, 0, 0) },
            uBottomFade: { value: new THREE.Vector2(0, 1) },
          };
          // Built imperatively so this exact uniforms object belongs to the
          // material; r3f's uniforms prop clones, breaking later `.value =`
          // reassignments (e.g. attaching textures).
          const material = new THREE.ShaderMaterial({
            uniforms,
            vertexShader: TILE_VERTEX,
            fragmentShader: TILE_FRAGMENT,
            transparent: true,
            depthWrite: false,
            depthTest: false,
          });
          return {
            ring: r,
            staticAngle: (ring.phase + (360 / ring.count) * i) * DEG,
            rounding: 20 + (seed % 14),
            panX: Math.cos(panAngle) * PAN_RADIUS,
            panY: Math.sin(panAngle) * PAN_RADIUS,
            img: (r * 9 + i) % IMAGE_COUNT,
            uniforms,
            material,
          };
        })
      ),
    []
  );

  useEffect(
    () => () => {
      tiles.forEach((tile) => tile.material.dispose());
    },
    [tiles]
  );

  const metrics = useMemo(() => {
    const vh = typeof window === "undefined" ? size.height : window.innerHeight;
    const vw = size.width;
    const vmax = Math.max(vw, vh) / 100;
    return {
      radii: RINGS.map((ring) =>
        Math.min(ring.radiusVmax * vmax, ring.radiusMax)
      ),
      tileW: Math.min(TILE_MAX_PX, vw * TILE_VW),
      imgSize: Math.min(IMAGE_MAX_PX, vw * IMAGE_VW),
    };
  }, [size.width, size.height]);

  // Resize-dependent uniforms.
  useEffect(() => {
    const tileH = metrics.tileW * 0.75;
    const rx = Math.min(size.width, FIELD_CAP_PX) * 1.2;
    const ry = size.height * 1.05;
    const fadeH = Math.min(
      BOTTOM_FADE_MAX_PX,
      size.height * BOTTOM_FADE_FRACTION
    );
    const yBottom = -size.height / 2;
    tiles.forEach((tile) => {
      tile.uniforms.uQuadSize.value.set(
        metrics.tileW + TILE_PAD,
        tileH + TILE_PAD
      );
      tile.uniforms.uTileHalf.value.set(metrics.tileW / 2, tileH / 2);
      tile.uniforms.uRadius.value = Math.min(tile.rounding, tileH / 2);
      tile.uniforms.uImgSize.value = metrics.imgSize;
      tile.uniforms.uFade.value.set(rx, ry, 0, 0);
      tile.uniforms.uBottomFade.value.set(yBottom, fadeH);
    });
  }, [tiles, metrics, size.width, size.height]);

  // Border color follows the theme token (canvas inherits `text-border`).
  useEffect(() => {
    const update = (): void => {
      const [r, g, b, a] = parseCssColor(getComputedStyle(gl.domElement).color);
      tiles.forEach((tile) => tile.uniforms.uBorder.value.set(r, g, b, a));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [tiles, gl]);

  useFrame((_, delta) => {
    // Scroll velocity drives a per-ring boost that each ring chases with its
    // own lag, creating a staggered ripple through the rows.
    const dt = Math.min(delta, 0.064);
    const target = reduced
      ? 0
      : Math.min(Math.abs(velocity.get()) / SPEED_DIVISOR, MAX_BOOST);
    const { angles, boosts } = sim.current;
    RINGS.forEach((ring, i) => {
      const lag = LAG_BASE + LAG_STEP * i;
      const previous = boosts[i] ?? 0;
      const boost = previous + (target - previous) * (1 - Math.exp(-dt / lag));
      boosts[i] = boost;
      if (!reduced) {
        const speed = (360 / ring.duration) * DEG;
        angles[i] =
          (angles[i] ?? 0) + dt * speed * (1 + boost * (1 + BOOST_STAGGER * i));
      }
    });

    const imgs = images.current;
    tiles.forEach((tile, index) => {
      const mesh = meshes.current[index];
      if (!mesh) return;
      const boost = boosts[tile.ring] ?? 0;
      const stretch =
        1 + (boost / MAX_BOOST) * (STRETCH_BASE + STRETCH_STEP * tile.ring);
      const radius = (metrics.radii[tile.ring] ?? 0) * stretch;
      const theta = (angles[tile.ring] ?? 0) + tile.staticAngle;
      const x = radius * Math.sin(theta);
      const y = radius * Math.cos(theta);
      mesh.position.set(x, y, 0);
      mesh.rotation.z = -(theta + Math.PI / 2);
      tile.uniforms.uImgCenter.value.set(x + tile.panX, y - tile.panY);

      // Lazily attach textures as the preloaded images finish decoding.
      if (!tile.uniforms.uMap.value) {
        let texture = textures.current[tile.img];
        if (!texture) {
          const img = imgs[tile.img];
          if (img && img.complete && img.naturalWidth > 0) {
            texture = new THREE.Texture(img);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = Math.min(
              4,
              gl.capabilities.getMaxAnisotropy()
            );
            texture.needsUpdate = true;
            textures.current[tile.img] = texture;
          }
        }
        if (texture) {
          tile.uniforms.uMap.value = texture;
          tile.uniforms.uHasMap.value = 1;
        }
      }
    });
  });

  return (
    <>
      {tiles.map((tile, index) => (
        <mesh
          key={index}
          geometry={geometry}
          frustumCulled={false}
          ref={(el) => {
            meshes.current[index] = el;
          }}
        >
          <primitive object={tile.material} attach="material" />
        </mesh>
      ))}
    </>
  );
}

export function OrbitField({
  images,
}: {
  images: RefObject<HTMLImageElement[]>;
}): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  return (
    // `text-border` lets the shader read the theme border token via CSS `color`.
    <div className="text-border absolute inset-0">
      <Canvas
        orthographic
        flat
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 100], zoom: 1, near: 0.1, far: 1000 }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        }}
        // offsetSize: the hero reveal scales an ancestor (0.96 → 1); rect-based
        // measurement would capture that transform and leave the canvas
        // undersized (tiles hard-clipping on the right). Offset sizes are pure
        // layout and immune to it.
        resize={{ scroll: false, offsetSize: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <FieldScene
          images={images}
          reduced={prefersReducedMotion}
          velocity={scrollVelocity}
        />
      </Canvas>
    </div>
  );
}

function IntroLoader({ progress, canSkip, onSkip }: { progress: number; canSkip: boolean; onSkip: () => void }): ReactNode {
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
      {canSkip && <button type="button" onClick={onSkip} className="text-muted-foreground absolute bottom-8 left-6 text-sm underline underline-offset-4 sm:left-10">进入网页</button>}
      <p aria-hidden="true" className="text-foreground absolute right-6 bottom-6 text-[clamp(88px,15vw,200px)] leading-none font-medium tracking-tighter tabular-nums sm:right-10 sm:bottom-10">{progress >= 100 ? "100" : progress.toFixed(1)}</p>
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
  const onGraphicsReady = useCallback(() => setGraphicsReady(true), []);
  const pageReady = usePageReadyCount();
  const total = HERO_DISPLAY_COVERS.length + 2 + PAGE_READY_STEPS;
  const revealed = prefersReducedMotion || !loading;

  useEffect(() => {
    let cancelled = false;
    const done = () => { if (!cancelled) setSettled(count => count + 1); };
    const images = HERO_DISPLAY_COVERS.map(cover => {
      const image = new window.Image();
      image.crossOrigin = "anonymous";
      image.fetchPriority = "high";
      image.src = cover.src;
      image.decode().then(done, done);
      return image;
    });
    document.fonts.ready.then(done, done);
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
  useEffect(() => { readiness.current = (settled + Number(graphicsReady) + pageReady) / total; }, [settled, graphicsReady, pageReady, total]);
  useEffect(() => {
    if (revealed) return;
    const started = performance.now();
    // Resource milestones accelerate the estimate; a slow request never freezes it.
    // The deadline releases the usable page while remaining assets load in place.
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - started;
      if (readiness.current >= 1 || elapsed >= 12000) {
        setProgress(100);
        return;
      }
      const target = Math.max(readiness.current * 94, 94 * (1 - Math.exp(-elapsed / 5000)));
      setProgress(value => Math.min(99.9, Math.max(value + 0.05, value + (target - value) * 0.12)));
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
        {!revealed && <IntroLoader key="intro" progress={progress} canSkip={canSkip} onSkip={() => setLoading(false)} />}
      </AnimatePresence>
    </section>
  );
}
