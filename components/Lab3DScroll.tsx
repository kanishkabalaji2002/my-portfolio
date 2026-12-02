"use client";

import Link from "next/link";
import { DM_Serif_Display } from "next/font/google";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CornerPanel } from "@/components/about/CornerPanel";

const caseSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
});

/** General Sans (loaded in app/layout.tsx), the body face used across the case studies */
const labSans = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";

type LabItem = {
  id: string;
  title: string;
  metaLeft: string;
  metaRight: string;
  href: string;
  newTab?: boolean;
  mediaBg?: string;
  image?: string;
  video?: string;
  poster?: string;
  youtube?: string;
  objectPosition?: string;
};

const CRAVE_YOUTUBE =
  "https://www.youtube.com/embed/tBODXzcn_2s?autoplay=1&mute=1&loop=1&playlist=tBODXzcn_2s&playsinline=1&controls=0&modestbranding=1&rel=0";

const setOne: LabItem[] = [
  {
    id: "ai-workflow",
    title: "How AI Tools Are Shaping (and Shaking) My Design Workflow",
    metaLeft: "Design",
    metaRight: "Read on Medium",
    href: "https://medium.com/@kanishkabalaji2002/how-ai-tools-are-shaping-and-shaking-my-design-workflow-7c3459acb9fa",
    newTab: true,
    image: "/play/ai-design-workflow.png",
  },
  {
    id: "notelify",
    title: "Notelify",
    metaLeft: "UX research",
    metaRight: "Claude AI",
    href: "/notelify",
    mediaBg: "#f5f4f0",
    video: "/notelify-work-card-recording.mp4",
    poster: "/notelify-work-card-poster.jpg",
  },
  {
    id: "accessibility",
    title: "Designing for Everyone: Why Taking an Accessibility Course Changed How I Think About UX",
    metaLeft: "UX",
    metaRight: "Read on Medium",
    href: "https://medium.com/@kanishkabalaji2002/designing-for-everyone-why-taking-an-accessibility-course-changed-how-i-think-about-ux-b6525fa66838",
    newTab: true,
    image: "/play/designing-for-everyone.png",
  },
  {
    id: "direct-manipulation",
    title: "Direct Manipulation",
    metaLeft: "Vite plugin",
    metaRight: "Live preview",
    href: "/direct-manipulation",
    mediaBg: "#f4f4f2",
    video: "/direct-manipulation-hero.mp4",
    poster: "/direct-manipulation-hero-poster.png",
  },
];

const setTwo: LabItem[] = [
  {
    id: "ux-research",
    title: "What is UX Research, Really?",
    metaLeft: "UX Research",
    metaRight: "Read on Medium",
    href: "https://medium.com/@kanishkabalaji2002/what-is-ux-research-really-4cf4bd8e917f",
    newTab: true,
    image: "/play/ux-research-really.png",
  },
  {
    id: "crave",
    title: "Crave",
    metaLeft: "Product design",
    metaRight: "FigBuild 2025",
    href: "https://devpost.com/software/crave-nx2e7r",
    newTab: true,
    mediaBg: "#0b1020",
    youtube: CRAVE_YOUTUBE,
  },
  {
    id: "ux-diff",
    title: "The Difference Between UX Research and UX Design",
    metaLeft: "UX",
    metaRight: "Read on Medium",
    href: "https://medium.com/@kanishkabalaji2002/the-difference-between-ux-research-and-ux-design-6c9d659c46ce",
    newTab: true,
    image: "/play/ux-research-vs-ux-design.png",
  },
  {
    id: "mhcid",
    title: "Applying to the MHCI+D Program at UW: Part 1",
    metaLeft: "Grad School",
    metaRight: "Read on Medium",
    href: "https://medium.com/@kanishkabalaji2002/applying-to-the-mhci-d-program-at-uw-part-1-4ec8de04bc01",
    newTab: true,
    image: "/play/mhcid-uw-part1.png",
    objectPosition: "center 35%",
  },
];

function CardMedia({ item }: { item: LabItem }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 10",
        overflow: "hidden",
        borderRadius: 12,
        background: item.mediaBg ?? "#f3f4f6",
      }}
    >
      {item.youtube ? (
        <iframe
          src={item.youtube}
          title={`${item.title} preview`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
            pointerEvents: "none",
          }}
        />
      ) : item.video ? (
        <video
          src={item.video}
          poster={item.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${item.title} preview`}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : item.image ? (
        // Plain img — Next/Image `fill` breaks inside 3D transforms in Safari.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.image}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: item.objectPosition ?? "center",
            display: "block",
          }}
        />
      ) : null}
    </div>
  );
}

function LabCard({ item }: { item: LabItem }) {
  return (
    <Link
      href={item.href}
      className="group"
      style={{ display: "block", minWidth: 0, textDecoration: "none", color: "inherit" }}
      {...(item.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={`Open ${item.title}`}
    >
      <CardMedia item={item} />
      <h2
        className={`${caseSerif.className} group-hover:opacity-70`}
        style={{
          marginTop: 8,
          fontSize: "0.8rem",
          fontWeight: 400,
          lineHeight: 1.3,
          letterSpacing: "-0.02em",
          color: "#111827",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          transition: "opacity 0.15s ease",
        }}
      >
        {item.title}
      </h2>
      <p style={{ marginTop: 3, fontSize: 11, color: "#6b7280" }}>
        {item.metaLeft}
        <span style={{ margin: "0 4px", color: "#d1d5db" }} aria-hidden>
          ·
        </span>
        {item.metaRight}
      </p>
    </Link>
  );
}

function CardGrid({ items }: { items: LabItem[] }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        columnGap: 12,
        rowGap: 14,
        alignContent: "start",
        width: "100%",
      }}
    >
      {items.map((item) => (
        <LabCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function Deck({
  children,
  style,
  active,
}: {
  children: ReactNode;
  style: {
    opacity: MotionValue<number>;
    x: MotionValue<string>;
    rotateY: MotionValue<number>;
  };
  active: boolean;
}) {
  const fadeRef = useRef<HTMLDivElement | null>(null);

  // Write opacity straight to the element from its motion value.
  useEffect(() => {
    const el = fadeRef.current;
    if (!el) return;
    const apply = (v: number) => {
      el.style.opacity = String(v);
    };
    apply(style.opacity.get());
    return style.opacity.on("change", apply);
  }, [style.opacity]);

  return (
    <motion.div
      style={{
        // All panels share one grid cell, so the stage is as tall as the tallest panel.
        gridArea: "1 / 1",
        width: "100%",
        x: style.x,
        rotateY: style.rotateY,
        transformOrigin: "50% 50%",
        pointerEvents: active ? "auto" : "none",
      }}
      aria-hidden={!active}
    >
      <div ref={fadeRef} style={{ opacity: style.opacity.get() }}>
        {children}
      </div>
    </motion.div>
  );
}

export default function Lab3DScroll() {
  const trackRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [activeSet, setActiveSet] = useState<1 | 2 | 3>(1);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActiveSet(v < 0.3 ? 1 : v < 0.67 ? 2 : 3);
  });

  // Panel 1 leaves as panel 2 arrives; panel 2 leaves as panel 3 (the corner) arrives.
  const setOneOpacity = useTransform(scrollYProgress, [0, 0.33], [1, 0]);
  const setOneX = useTransform(scrollYProgress, [0, 0.33], ["0%", "-34%"]);
  const setOneRotate = useTransform(scrollYProgress, [0, 0.33], [0, -38]);

  const setTwoOpacity = useTransform(scrollYProgress, [0.2, 0.5, 0.83], [0, 1, 0]);
  const setTwoX = useTransform(scrollYProgress, [0.2, 0.5, 0.83], ["48%", "0%", "-34%"]);
  const setTwoRotate = useTransform(scrollYProgress, [0.2, 0.5, 0.83], [38, 0, -38]);

  const cornerOpacity = useTransform(scrollYProgress, [0.5, 0.83], [0, 1]);
  const cornerX = useTransform(scrollYProgress, [0.5, 0.83], ["48%", "0%"]);
  const cornerRotate = useTransform(scrollYProgress, [0.5, 0.83], [38, 0]);

  if (reduceMotion) {
    return (
      <section className={`${labSans} flex w-full flex-col items-center gap-16 px-4 pb-16 pt-10 sm:px-6 sm:pt-12`}>
        <div className="w-full max-w-[840px]">
          <CardGrid items={[...setOne, ...setTwo]} />
        </div>
        <div className="w-full max-w-[840px]">
          <CornerPanel />
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} className={`${labSans} relative`} style={{ height: "300vh" }}>
      <div
        className="sticky top-14 flex w-full justify-center bg-white sm:top-16"
        style={{ paddingTop: 40, paddingBottom: 20, paddingLeft: 16, paddingRight: 16 }}
      >
        <div style={{ width: "100%", maxWidth: 840 }}>
          <div
            style={{
              display: "grid",
              width: "100%",
              perspective: 1100,
              perspectiveOrigin: "50% 40%",
            }}
          >
            <Deck
              active={activeSet === 1}
              style={{
                opacity: setOneOpacity,
                x: setOneX,
                rotateY: setOneRotate,
              }}
            >
              <CardGrid items={setOne} />
            </Deck>
            <Deck
              active={activeSet === 2}
              style={{
                opacity: setTwoOpacity,
                x: setTwoX,
                rotateY: setTwoRotate,
              }}
            >
              <CardGrid items={setTwo} />
            </Deck>
            <Deck
              active={activeSet === 3}
              style={{
                opacity: cornerOpacity,
                x: cornerX,
                rotateY: cornerRotate,
              }}
            >
              <CornerPanel />
            </Deck>
          </div>

          <p style={{ marginTop: 16, textAlign: "center", fontSize: 12, color: "#9ca3af" }}>
            Keep scrolling for more · scroll up to return
          </p>
        </div>
      </div>
    </section>
  );
}
