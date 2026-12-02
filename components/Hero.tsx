"use client";

import { Inter } from "next/font/google";
import { useEffect, useRef, useState } from "react";

const heroFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (mq.matches) {
        v.pause();
      } else {
        v.play().catch(() => {});
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = heroMediaRef.current;
    if (!el) return;

    const update = () => {
      const bottom = el.getBoundingClientRect().bottom;
      setHeroVisible(bottom > 4);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      className={`${heroFont.className} overflow-x-clip bg-white pb-0`}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-10 pt-8 sm:px-6 sm:pt-10 md:px-8 md:pb-12 md:pt-12 lg:flex-row lg:items-center lg:gap-10 lg:px-12 lg:pb-14 lg:pt-14">
        <div className="flex min-w-0 flex-1 flex-col justify-center lg:max-w-[52%]">
          <div className="mb-5 flex flex-wrap justify-start gap-2 sm:mb-6">
            <span className="inline-flex cursor-default select-none items-center rounded-full border border-neutral-200/90 bg-white px-3.5 py-2 text-[13px] font-medium text-neutral-700 shadow-sm">
              Open to Full-Time Roles
            </span>
            <span className="inline-flex cursor-default select-none items-center rounded-full border border-neutral-200/90 bg-white px-3.5 py-2 text-[13px] font-medium text-neutral-700 shadow-sm">
              Product Design · UX Research
            </span>
          </div>

          <blockquote className="m-0 mb-3 w-full max-w-xl border-0 p-0 text-left [direction:ltr] sm:mb-4 sm:max-w-2xl lg:max-w-none">
            <p
              className="w-full text-left text-[clamp(1.05rem,3.8vw,1.7rem)] leading-snug tracking-[-0.01em] text-[#374151] [text-wrap:pretty] hyphens-none md:leading-[1.5] lg:leading-[1.55]"
              style={{ textAlign: "left" }}
            >
              I design for one person until it works for everyone.
            </p>
          </blockquote>
          <p className="m-0 w-full max-w-xl text-left text-[17px] font-normal leading-relaxed tracking-[-0.01em] text-[#4b5563] [text-wrap:pretty] sm:max-w-2xl sm:text-[18px] lg:max-w-none">
            Embedded in product teams across enterprise, e-commerce, consumer, and
            consulting, taking work from early research through release. Currently
            finishing my HCI degree at UW Seattle.
          </p>

          <p
            className={`mt-6 text-left text-[10px] font-medium tracking-[0.14em] text-gray-400 transition-opacity duration-500 ease-out sm:mt-8 sm:text-[11px] ${heroVisible ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          >
            Scroll to explore{" "}
            <span className="inline-block translate-y-px animate-scroll-hint-arrow">
              ↓
            </span>
          </p>
        </div>

        <div
          ref={heroMediaRef}
          className="flex w-full shrink-0 items-center justify-center lg:w-[min(44%,420px)] lg:justify-end"
        >
          <video
            ref={videoRef}
            className="h-auto max-h-[min(72svh,560px)] w-full max-w-[min(100%,420px)] object-contain object-center [transform:translateZ(0)] [backface-visibility:hidden] lg:max-w-none"
            width={464}
            height={610}
            src="/white_background_video.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Introductory video"
          />
        </div>
      </div>
    </section>
  );
}
