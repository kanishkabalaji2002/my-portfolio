"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { monoFont } from "@/lib/fonts";

/** world-dots.svg is an equirectangular map: lon -142..106, lat 66..-8, viewBox 1160 x 346. */
const MAP_W = 1160;
const MAP_H = 346;

const pctX = (lon: number) => ((lon + 142) / 248) * 100;
const pctY = (lat: number) => ((66 - lat) / 74) * 100;
const vbX = (lon: number) => (pctX(lon) / 100) * MAP_W;
const vbY = (lat: number) => (pctY(lat) / 100) * MAP_H;

/** "topleft" sits above the pin and extends to its left, for pins close to the right edge of a phone. */
type LabelSide = "left" | "right" | "top" | "topleft" | "bottom";

type Place = {
  id: string;
  city: string;
  tag: string;
  line: string;
  lat: number;
  lon: number;
  labelSide: LabelSide;
  /** Chennai and Bangalore sit almost on top of each other, so their pins are a little smaller. */
  small?: boolean;
  pulse?: boolean;
  /**
   * Push the 44px tap area to one side of the dot, so two pins this close
   * don't cover each other (the later one would otherwise swallow the click).
   */
  hit?: "left" | "right";
};

/** In the order I lived in them. */
const PLACES: Place[] = [
  {
    id: "chennai",
    city: "Chennai",
    tag: "Born here",
    line: "Where it started.",
    lat: 13.08,
    lon: 80.27,
    // Above the pin and to its left: a side label runs off the right edge of a phone.
    labelSide: "topleft",
    small: true,
    hit: "right",
  },
  {
    id: "bangalore",
    city: "Bangalore",
    tag: "Home base",
    line: "Grew up here, and studied design at Srishti.",
    lat: 12.97,
    lon: 77.59,
    labelSide: "left",
    small: true,
    hit: "left",
  },
  {
    id: "minneapolis",
    city: "Minneapolis",
    tag: "A detour",
    line: "School years.",
    lat: 44.98,
    lon: -93.27,
    labelSide: "top",
  },
  {
    id: "seattle",
    city: "Seattle",
    tag: "2025 to 2026",
    line: "MHCI+D at the University of Washington.",
    lat: 47.61,
    lon: -122.33,
    labelSide: "bottom",
  },
  {
    id: "new-york",
    city: "New York",
    tag: "Now",
    line: "Based here, and open to full-time roles.",
    lat: 40.71,
    lon: -74.0,
    labelSide: "right",
    pulse: true,
  },
];

const DEFAULT_ID = "new-york";

type Arc = { from: string; to: string; lift: number; faint?: boolean };

/** Chennai → Bangalore → Minneapolis → Bangalore → Seattle → New York. */
const ARCS: Arc[] = [
  { from: "chennai", to: "bangalore", lift: 0.28 },
  { from: "bangalore", to: "minneapolis", lift: 0.28 },
  // Return leg: lower and fainter so it doesn't sit on top of the outbound arc.
  { from: "minneapolis", to: "bangalore", lift: 0.12, faint: true },
  { from: "bangalore", to: "seattle", lift: 0.28 },
  { from: "seattle", to: "new-york", lift: 0.28 },
];

const ARC_MS = 800;

function placeById(id: string): Place {
  return PLACES.find((p) => p.id === id) ?? PLACES[0];
}

/** Quadratic curve that bows upward (toward smaller y). */
function arcPath(from: Place, to: Place, lift: number): string {
  const x1 = vbX(from.lon);
  const y1 = vbY(from.lat);
  const x2 = vbX(to.lon);
  const y2 = vbY(to.lat);
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 - Math.max(dist * lift, 6);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const LABEL_SIDE_CLASS: Record<LabelSide, string> = {
  left: "right-[calc(50%_+_9px)] top-1/2 -translate-y-1/2",
  right: "left-[calc(50%_+_9px)] top-1/2 -translate-y-1/2",
  top: "bottom-[calc(50%_+_9px)] left-1/2 -translate-x-1/2",
  topleft: "bottom-[calc(50%_+_9px)] right-4",
  bottom: "top-[calc(50%_+_9px)] left-1/2 -translate-x-1/2",
};

/** Keeps the card on the map: anchored right near India, left near the Americas' west edge. */
function cardPosition(place: Place): CSSProperties {
  const x = pctX(place.lon);
  const y = pctY(place.lat);
  const base: CSSProperties = { bottom: `calc(${100 - y}% + 16px)` };
  if (x > 70) return { ...base, right: `calc(${100 - x}% - 18px)` };
  if (x < 30) return { ...base, left: `calc(${x}% - 18px)` };
  return { ...base, left: `${x}%`, transform: "translateX(-50%)" };
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

const NY_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 5000);
  return () => window.clearInterval(id);
}

function getNyTime() {
  return NY_TIME_FORMAT.format(new Date());
}

type WhereIveLivedProps = {
  /** Rendered under the intro line, above the map. */
  children?: ReactNode;
};

export default function WhereIveLived({ children }: WhereIveLivedProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  // Empty on the server so the live time never causes a hydration mismatch.
  const nyTime = useSyncExternalStore(subscribeClock, getNyTime, () => "");
  const [selectedId, setSelectedId] = useState(DEFAULT_ID);
  const [inView, setInView] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  // Reduced motion shows the route already drawn.
  const drawn = inView || reduced;

  // Draw the route once, when the map scrolls into view.
  useEffect(() => {
    const el = mapRef.current;
    if (!el || reduced) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const selected = placeById(selectedId);

  return (
    <section aria-label="Where I've lived">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="[font-family:'General_Sans',ui-sans-serif,sans-serif] text-[clamp(1.25rem,3vw,1.875rem)] font-normal leading-[1.15] tracking-[-0.02em] text-gray-900">
            Next stop: your team?
          </h2>
          <p
            className="shrink-0 whitespace-nowrap text-xs tabular-nums text-[#8A8A8A] sm:text-sm"
            style={{ fontFamily: monoFont.style.fontFamily }}
          >
            <span>New York</span>
            {nyTime ? <span className="ml-2 font-bold text-[#111110]">{nyTime}</span> : null}
          </p>
        </div>
        <p className="mt-2 text-base leading-relaxed text-gray-500">
          I&apos;ve redesigned my life a few times. Your product&apos;s next.
        </p>
        {children}
      </div>

      {/* Space above the map so the card for the northern pins has somewhere to sit. */}
      <div
        ref={mapRef}
        className="relative mt-16 w-full lg:mt-12"
        style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/world-dots.svg"
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full select-none"
        />

        <svg
          aria-hidden
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          {ARCS.map((arc, i) => (
            <path
              key={`${arc.from}-${arc.to}-${i}`}
              d={arcPath(placeById(arc.from), placeById(arc.to), arc.lift)}
              pathLength={1}
              fill="none"
              strokeLinecap="round"
              className="stroke-gray-500 stroke-[2.5] max-sm:stroke-[5]"
              style={{
                // "1 2" keeps the round cap from leaving a dot at the end while the arc is hidden.
                strokeDasharray: "1 2",
                strokeDashoffset: drawn ? 0 : 1,
                strokeOpacity: arc.faint ? 0.3 : 0.7,
                transition: reduced ? "none" : `stroke-dashoffset ${ARC_MS}ms ease-in-out ${i * ARC_MS}ms`,
              }}
            />
          ))}
        </svg>

        {PLACES.map((place) => {
          const isSelected = place.id === selectedId;
          return (
            <button
              key={place.id}
              type="button"
              aria-label={`${place.city}: ${place.line}`}
              aria-pressed={isSelected}
              onClick={() => setSelectedId(place.id)}
              className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-900 ${
                isSelected ? "z-20" : "z-10"
              } ${place.hit ? "pointer-events-none" : ""}`}
              style={{ left: `${pctX(place.lon)}%`, top: `${pctY(place.lat)}%` }}
            >
              {place.hit ? (
                <span
                  aria-hidden
                  className={`pointer-events-auto absolute inset-y-0 cursor-pointer ${
                    place.hit === "right"
                      ? "left-[calc(50%_-_3px)] -right-[19px]"
                      : "-left-[19px] right-[calc(50%_-_3px)]"
                  }`}
                />
              ) : null}
              {place.pulse ? (
                <span
                  aria-hidden
                  className="absolute h-6 w-6 rounded-full bg-gray-900/25 motion-safe:animate-ping"
                />
              ) : null}
              {/* Selected is filled; unselected is a hollow ring, so state doesn't rely on color alone. */}
              <span
                aria-hidden
                className={`relative rounded-full border-2 transition-colors ${
                  place.small ? "h-2.5 w-2.5" : "h-3 w-3"
                } ${isSelected ? "border-gray-900 bg-gray-900" : "border-gray-500 bg-white"}`}
              />
              <span
                aria-hidden
                className={`pointer-events-none absolute whitespace-nowrap rounded bg-white/80 px-1 text-[10px] leading-4 sm:text-xs ${
                  LABEL_SIDE_CLASS[place.labelSide]
                } ${isSelected ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}
              >
                {place.city}
              </span>
            </button>
          );
        })}

        <div
          role="status"
          className="pointer-events-none absolute z-30 w-max max-w-[min(15rem,72vw)] rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-left shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          style={cardPosition(selected)}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">{selected.tag}</p>
          <p className="mt-1 text-[13px] leading-snug text-gray-900">{selected.line}</p>
        </div>
      </div>
    </section>
  );
}
