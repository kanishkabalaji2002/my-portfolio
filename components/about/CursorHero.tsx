"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { caseSerif } from "@/lib/fonts";
import "./about-cursor-hero.css";

/** General Sans (loaded in app/layout.tsx), the body face used across the case studies */
const generalSans = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";

function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src);
}

/**
 * Swap `src` / `caption` strings anytime — keep this shape.
 * Use `.mp4` / `.webm` / `.mov` paths for video (full frame in box, not cropped).
 */
const imagePool = [
  { src: "/images/about/1.jpg", caption: "2 years, 40 episodes" },
  { src: "/images/about/2.jpg", caption: "grew up with my favorite person" },
  { src: "/images/about/3.jpg", caption: "eating is my hobby" },
  { src: "/images/about/4.jpg", caption: "planned the trip around this meal" },
  {
    src: "/images/about/5.jpg",
    caption: "own my first and only cooking competition at age 6",
  },
  { src: "/images/about/6.jpg", caption: "my cohort!" },
  { src: "/images/about/7.jpg", caption: "still thinking about this one" },
  {
    src: "/images/about/8.jpg",
    caption: "wrote in chinese for the first time",
  },
  { src: "/images/about/9.jpg", caption: "sunset chaser" },
  { src: "/images/about/10.jpg", caption: "new photo" },
  { src: "/images/about/11.jpg", caption: "new photo" },
  { src: "/images/about/12.jpg", caption: "new photo" },
  { src: "/images/about/13.jpg", caption: "new photo" },
  { src: "/images/about/14.jpg", caption: "new photo" },
  { src: "/images/about/15.jpg", caption: "new photo" },
  { src: "/images/about/16.jpg", caption: "new photo" },
  { src: "/images/about/17.jpg", caption: "new photo" },
];

/** Casual scattered layout for coarse pointer fallback — kept toward edges, away from center copy. */
const STATIC_PRINT_LAYOUT = [
  {
    poolIndex: 0,
    left: "3%",
    top: "10%",
    width: 176,
    aspect: 3 / 4,
    rotate: -6,
    mLeft: "0%",
    mTop: "0%",
    mWidth: "32%",
  },
  {
    poolIndex: 1,
    left: "72%",
    top: "8%",
    width: 198,
    aspect: 4 / 3,
    rotate: 5,
    mLeft: "34%",
    mTop: "6%",
    mWidth: "32%",
  },
  {
    poolIndex: 2,
    left: "6%",
    top: "38%",
    width: 164,
    aspect: 4 / 3,
    rotate: -4,
    mLeft: "0%",
    mTop: "36%",
    mWidth: "32%",
  },
  {
    poolIndex: 3,
    left: "78%",
    top: "28%",
    width: 188,
    aspect: 3 / 4,
    rotate: 6,
    mLeft: "34%",
    mTop: "28%",
    mWidth: "32%",
  },
  {
    poolIndex: 4,
    left: "4%",
    top: "62%",
    width: 182,
    aspect: 4 / 3,
    rotate: -5,
    mLeft: "0%",
    mTop: "58%",
    mWidth: "32%",
  },
  {
    poolIndex: 5,
    left: "74%",
    top: "52%",
    width: 200,
    aspect: 3 / 4,
    rotate: 4,
    mLeft: "34%",
    mTop: "64%",
    mWidth: "32%",
  },
  {
    poolIndex: 6,
    left: "10%",
    top: "78%",
    width: 170,
    aspect: 4 / 3,
    rotate: -3,
    mLeft: "0%",
    mTop: "79%",
    mWidth: "32%",
  },
  {
    poolIndex: 7,
    left: "68%",
    top: "72%",
    width: 186,
    aspect: 3 / 4,
    rotate: 5,
    mLeft: "66%",
    mTop: "11%",
    mWidth: "32%",
  },
  {
    poolIndex: 8,
    left: "42%",
    top: "4%",
    width: 160,
    aspect: 4 / 3,
    rotate: -2,
    mLeft: "66%",
    mTop: "47%",
    mWidth: "32%",
  },
  {
    poolIndex: 9,
    left: "44%",
    top: "76%",
    width: 172,
    aspect: 3 / 4,
    rotate: 3,
    mLeft: "66%",
    mTop: "67%",
    mWidth: "32%",
  },
] as const;

function shuffleIndices(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(Math.max(n, lo), hi);
}

function rectsOverlap(
  a: { left: number; top: number; width: number; height: number },
  b: { left: number; top: number; width: number; height: number },
): boolean {
  return (
    a.left < b.left + b.width &&
    a.left + a.width > b.left &&
    a.top < b.top + b.height &&
    a.top + a.height > b.top
  );
}

/** Minimum gap between spawn boxes (photo + caption), edge to edge. */
const SPAWN_BOX_GAP_PX = 14;

/** Room for end-state drift (must match CSS translateY in keyframes). */
const SPAWN_DRIFT_DOWN_PX = 30;

/** No caption block under photos. */
const CAPTION_BLOCK_MIN_PX = 0;

/** Keep spawns inside hero while rotated (~±8deg). */
const SPAWN_ROTATION_PAD_PX = 20;

/** Inset from left/right edges. */
const SPAWN_EDGE_X_PX = 10;

/** Inset from top (below Safari chrome overlap). */
const SPAWN_EDGE_TOP_PX = 10;

/** Breathing room above bottom edge (scroll hint / drift tail). */
const SPAWN_BOTTOM_MARGIN_PX = 16;

function inflateRect(
  r: { left: number; top: number; width: number; height: number },
  pad: number,
): { left: number; top: number; width: number; height: number } {
  return {
    left: r.left - pad,
    top: r.top - pad,
    width: r.width + pad * 2,
    height: r.height + pad * 2,
  };
}

function overlapsAnyOccupied(
  box: { left: number; top: number; width: number; height: number },
  occupied: ReadonlyArray<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>,
  gapPx: number,
): boolean {
  const half = gapPx / 2;
  const inflatedBox = inflateRect(box, half);
  for (const o of occupied) {
    if (rectsOverlap(inflatedBox, inflateRect(o, half))) {
      return true;
    }
  }
  return false;
}

function spawnBoxIsValid(
  box: { left: number; top: number; width: number; height: number },
  hw: number,
  hh: number,
  copyPad: { left: number; top: number; width: number; height: number },
  occupied: ReadonlyArray<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>,
): boolean {
  if (
    box.left < SPAWN_EDGE_X_PX ||
    box.top < SPAWN_EDGE_TOP_PX ||
    box.left + box.width > hw - SPAWN_EDGE_X_PX ||
    box.top + box.height > hh - SPAWN_BOTTOM_MARGIN_PX
  ) {
    return false;
  }
  if (rectsOverlap(box, copyPad)) return false;
  if (overlapsAnyOccupied(box, occupied, SPAWN_BOX_GAP_PX)) return false;
  return true;
}

/**
 * Place the card so the photo sits under the cursor (caption below). Small jitter + clamp;
 * if overlapping copy/other prints, retry jitter or nudge toward hero center.
 */
function placementAtCursor(
  cursorX: number,
  cursorY: number,
  hw: number,
  hh: number,
  outerW: number,
  outerH: number,
  photoH: number,
  copyPad: { left: number; top: number; width: number; height: number },
  occupied: ReadonlyArray<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>,
): { left: number; top: number } | null {
  const minL = SPAWN_EDGE_X_PX;
  const maxL = hw - outerW - SPAWN_EDGE_X_PX;
  const minT = SPAWN_EDGE_TOP_PX;
  const maxT = hh - outerH - SPAWN_BOTTOM_MARGIN_PX;

  const tryPlace = (
    ox: number,
    oy: number,
  ): { left: number; top: number } | null => {
    let left = cursorX - outerW / 2 + ox;
    let top = cursorY - photoH / 2 + oy;
    left = clamp(left, minL, Math.max(minL, maxL));
    top = clamp(top, minT, Math.max(minT, maxT));
    const box = { left, top, width: outerW, height: outerH };
    if (spawnBoxIsValid(box, hw, hh, copyPad, occupied)) {
      return { left, top };
    }
    return null;
  };

  for (let i = 0; i < 45; i++) {
    const p = tryPlace(randBetween(-30, 30), randBetween(-30, 30));
    if (p) return p;
  }

  const hx = hw / 2;
  const hy = hh / 2;
  for (let s = 1; s <= 36; s++) {
    const t = s / 36;
    const pullX = (hx - cursorX) * t * 0.45;
    const pullY = (hy - cursorY) * t * 0.45;
    const p = tryPlace(pullX, pullY);
    if (p) return p;
  }

  return null;
}

/** Random anchor in the hero, then same jitter/validity as `placementAtCursor`. */
function randomAnchorPlacement(
  hw: number,
  hh: number,
  outerW: number,
  outerH: number,
  photoH: number,
  copyPad: { left: number; top: number; width: number; height: number },
  occupied: ReadonlyArray<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>,
): { left: number; top: number } | null {
  for (let i = 0; i < 70; i++) {
    const cx = randBetween(
      SPAWN_EDGE_X_PX + outerW * 0.2,
      hw - SPAWN_EDGE_X_PX - outerW * 0.2,
    );
    const cy = randBetween(
      SPAWN_EDGE_TOP_PX + photoH * 0.45,
      hh - SPAWN_BOTTOM_MARGIN_PX - (outerH - photoH * 0.45),
    );
    const p = placementAtCursor(
      cx,
      cy,
      hw,
      hh,
      outerW,
      outerH,
      photoH,
      copyPad,
      occupied,
    );
    if (p) return p;
  }
  return null;
}

/** Next spawn attempt delay (ms). */
const SPAWN_INTERVAL_MIN_MS = 400;
const SPAWN_INTERVAL_MAX_MS = 2200;

/** Drift animation length per card (s) — “go” at random. */
const DRIFT_DURATION_MIN_S = 5;
const DRIFT_DURATION_MAX_S = 12;

export function CursorHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const copyBlockRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  const spawnTimerRef = useRef<ReturnType<typeof setTimeout> | number | null>(
    null,
  );
  const activeImageCountRef = useRef(0);
  const activeSpawnRectsRef = useRef<
    Array<{ left: number; top: number; width: number; height: number }>
  >([]);
  /** Pool indices currently animating — same photo won't spawn again until it finishes. */
  const activePoolIndicesRef = useRef<Set<number>>(new Set());
  /** Shuffled order — each index appears at most once per visit; never reshuffled (add more assets to imagePool instead). */
  const imageDeckRef = useRef<number[]>([]);
  const nextAspectIsFourThreeRef = useRef(true);

  const cursorClientRef = useRef({ x: 0, y: 0 });
  const cursorRafRef = useRef<number | null>(null);

  const [mode, setMode] = useState<"hydrating" | "interactive" | "static">(
    "hydrating",
  );
  /** Phone-width: keep the headline at the top so drifting photos don't cover it. */
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const narrowMq = window.matchMedia("(max-width: 640px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setNarrow(narrowMq.matches);
      // Photos keep drifting on phone and desktop. Frozen collage only if the user asks for less motion.
      setMode(reducedMq.matches ? "static" : "interactive");
    };
    sync();
    narrowMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);
    return () => {
      narrowMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (mode !== "interactive") return;

    const hero = heroRef.current;
    const layer = layerRef.current;
    const cursor = cursorRef.current;
    if (!hero || !layer) return;

    const popNextPoolIndex = (): number | null => {
      const n = imagePool.length;
      if (n === 0) return null;

      if (imageDeckRef.current.length === 0) {
        imageDeckRef.current = shuffleIndices(n);
      }

      let attempts = 0;
      const maxAttempts = Math.max(n * 6, 24);
      while (attempts < maxAttempts && imageDeckRef.current.length > 0) {
        const idx = imageDeckRef.current.shift();
        if (idx === undefined) break;
        if (!activePoolIndicesRef.current.has(idx)) {
          return idx;
        }
        imageDeckRef.current.push(idx);
        attempts++;
      }

      return null;
    };

    imageDeckRef.current = shuffleIndices(imagePool.length);

    const flushCursor = () => {
      cursorRafRef.current = null;
      const el = cursorRef.current;
      if (!el) return;
      const rect = hero.getBoundingClientRect();
      const x = cursorClientRef.current.x - rect.left;
      const y = cursorClientRef.current.y - rect.top;
      el.style.transform = `translate(${x - 5}px, ${y - 5}px)`;
    };

    const scheduleCursorRaf = () => {
      if (cursorRafRef.current !== null) return;
      cursorRafRef.current = requestAnimationFrame(() => {
        cursorRafRef.current = null;
        flushCursor();
      });
    };

    const maybeSpawn = () => {
      if (activeImageCountRef.current >= 6) return;

      const rect = hero.getBoundingClientRect();
      const hw = rect.width;
      const hh = rect.height;

      const poolIdxPre = popNextPoolIndex();
      if (poolIdxPre === null) return;

      const w = randBetween(180, 240);
      const ar = nextAspectIsFourThreeRef.current ? 4 / 3 : 3 / 4;
      nextAspectIsFourThreeRef.current = !nextAspectIsFourThreeRef.current;

      const photoH = w / ar;
      const outerH =
        photoH +
        CAPTION_BLOCK_MIN_PX +
        SPAWN_DRIFT_DOWN_PX +
        SPAWN_ROTATION_PAD_PX;
      const outerW = Math.max(w, 300) + SPAWN_ROTATION_PAD_PX;

      const copyEl = copyBlockRef.current;
      const margin = 28;
      const copyPad =
        copyEl != null
          ? (() => {
              const cr = copyEl.getBoundingClientRect();
              return {
                left: cr.left - rect.left - margin,
                top: cr.top - rect.top - margin,
                width: cr.width + margin * 2,
                height: cr.height + margin * 2,
              };
            })()
          : {
              left: hw / 2 - Math.min(290, hw * 0.42),
              top: hh / 2 - Math.min(220, hh * 0.28),
              width: Math.min(580, hw * 0.84),
              height: Math.min(380, hh * 0.52),
            };

      const placement = randomAnchorPlacement(
        hw,
        hh,
        outerW,
        outerH,
        photoH,
        copyPad,
        activeSpawnRectsRef.current,
      );
      if (!placement) {
        imageDeckRef.current.unshift(poolIdxPre);
        return;
      }

      const { left, top } = placement;

      const rot = randBetween(-8, 8);
      const poolIdx = poolIdxPre;
      const item = imagePool[poolIdx] ?? imagePool[0]!;

      const wrap = document.createElement("div");
      wrap.className = "cursor-hero-spawn";
      const driftS = randBetween(DRIFT_DURATION_MIN_S, DRIFT_DURATION_MAX_S);
      wrap.style.animation = `cursor-hero-drift ${driftS}s linear forwards`;
      wrap.style.setProperty("--cursor-hero-rot", `${rot}deg`);
      Object.assign(wrap.style, {
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        left: `${left}px`,
        top: `${top}px`,
      });

      const photoFrame = document.createElement("div");
      photoFrame.className = "cursor-hero-spawn-photo";
      photoFrame.style.width = `${w}px`;
      photoFrame.style.aspectRatio = `${ar}`;

      if (isVideoSrc(item.src)) {
        const video = document.createElement("video");
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.autoplay = true;
        video.setAttribute("playsinline", "");
        video.draggable = false;
        void video.play().catch(() => {});
        photoFrame.appendChild(video);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = "";
        img.draggable = false;
        photoFrame.appendChild(img);
      }

      wrap.appendChild(photoFrame);

      const spawnRect = {
        left,
        top,
        width: outerW,
        height: outerH,
      };
      activeSpawnRectsRef.current.push(spawnRect);
      activePoolIndicesRef.current.add(poolIdx);
      activeImageCountRef.current += 1;

      let cleaned = false;
      const done = () => {
        if (cleaned) return;
        cleaned = true;
        wrap.removeEventListener("animationend", done);
        wrap.removeEventListener("animationcancel", done);
        const vid = photoFrame.querySelector("video");
        if (vid) {
          vid.pause();
        }
        activeImageCountRef.current -= 1;
        activePoolIndicesRef.current.delete(poolIdx);
        const rects = activeSpawnRectsRef.current;
        const ix = rects.indexOf(spawnRect);
        if (ix !== -1) rects.splice(ix, 1);
        if (wrap.parentNode === layer) {
          layer.removeChild(wrap);
        }
      };
      wrap.addEventListener("animationend", done);
      wrap.addEventListener("animationcancel", done);

      layer.appendChild(wrap);
    };

    const onMove = (e: MouseEvent) => {
      cursorClientRef.current = { x: e.clientX, y: e.clientY };
      if (cursor) {
        scheduleCursorRaf();
      }
    };

    const scheduleNextSpawn = () => {
      spawnTimerRef.current = window.setTimeout(
        () => {
          maybeSpawn();
          scheduleNextSpawn();
        },
        randBetween(SPAWN_INTERVAL_MIN_MS, SPAWN_INTERVAL_MAX_MS),
      );
    };

    hero.addEventListener("mousemove", onMove);
    scheduleNextSpawn();

    return () => {
      hero.removeEventListener("mousemove", onMove);
      if (spawnTimerRef.current !== null) {
        clearTimeout(spawnTimerRef.current);
        spawnTimerRef.current = null;
      }
      if (cursorRafRef.current !== null) {
        cancelAnimationFrame(cursorRafRef.current);
        cursorRafRef.current = null;
      }
      layer.replaceChildren();
      activeImageCountRef.current = 0;
      activeSpawnRectsRef.current = [];
      activePoolIndicesRef.current.clear();
      imageDeckRef.current = [];
    };
  }, [mode]);

  const showStatic = mode === "static";
  const phoneLayout = narrow;

  return (
    <section
      ref={heroRef}
      className={`cursor-hero-section relative h-[100vh] overflow-hidden bg-white${showStatic ? " is-static" : ""}${phoneLayout ? " is-phone" : ""}`}
      style={{
        cursor: "auto",
      }}
      aria-label="About introduction"
    >
      <div
        ref={layerRef}
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden
      />

      {showStatic ? (
        <div className="cursor-hero-static-frame" aria-hidden>
          <div className="cursor-hero-static-inner">
            {STATIC_PRINT_LAYOUT.map((slot) => {
              const item = imagePool[slot.poolIndex];
              if (!item) return null;
              const height = Math.round(slot.width / slot.aspect);
              const printStyle: CSSProperties = phoneLayout
                ? {
                    left: slot.mLeft,
                    top: slot.mTop,
                    width: slot.mWidth,
                    transform: `rotate(${slot.rotate}deg)`,
                  }
                : {
                    left: slot.left,
                    top: slot.top,
                    transform: `rotate(${slot.rotate}deg)`,
                  };
              const photoStyle: CSSProperties = phoneLayout
                ? { width: "100%", aspectRatio: String(slot.aspect) }
                : { width: slot.width, height };
              return (
                <div
                  key={`${slot.poolIndex}-${slot.left}-${slot.top}`}
                  className="cursor-hero-static-print"
                  style={printStyle}
                >
                  <div className="cursor-hero-static-photo" style={photoStyle}>
                    {isVideoSrc(item.src) ? (
                      <video
                        className="h-full w-full object-contain"
                        src={item.src}
                        width={slot.width}
                        height={height}
                        muted
                        playsInline
                        loop
                        autoPlay
                        draggable={false}
                      />
                    ) : (
                      <Image
                        src={item.src}
                        alt=""
                        width={slot.width}
                        height={height}
                        sizes={phoneLayout ? "33vw" : `${slot.width}px`}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div
        ref={copyBlockRef}
        className={`cursor-hero-copy pointer-events-none z-20 px-5 text-center ${generalSans} ${
          phoneLayout
            ? "absolute inset-x-0 top-[72px] max-w-none"
            : "absolute left-1/2 top-1/2 max-w-[520px] -translate-x-1/2 -translate-y-1/2 px-4"
        }`}
      >
        <p
          className={`mb-4 text-[#111] sm:mb-5 ${caseSerif.className}`}
          style={{
            fontSize: phoneLayout
              ? "clamp(22px, 7vw, 30px)"
              : "clamp(22px, 2.8vw, 36px)",
            fontWeight: 400,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
          }}
        >
          designer. researcher. slightly obsessed with food.
        </p>
        <p
          className="font-normal text-[#666]"
          style={{
            fontSize: phoneLayout
              ? "clamp(14px, 3.8vw, 17px)"
              : "clamp(14px, 1.6vw, 19px)",
            fontWeight: 400,
            lineHeight: 1.65,
          }}
        >
          I design the way I eat: curiously, experimentally, always looking for
          the next interesting thing.
        </p>
      </div>

      <p className={`cursor-hero-scroll-hint ${generalSans}`}>
        scroll to explore
      </p>
    </section>
  );
}
