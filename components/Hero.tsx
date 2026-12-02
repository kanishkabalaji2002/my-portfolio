"use client";

import { DM_Serif_Display, Inter } from "next/font/google";
import { useEffect, useRef } from "react";

const heroFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

/** Case study heading font (DM Serif Display) */
const caseSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
});

function CompanyInlineLink({
  href,
  name,
}: {
  href: string;
  name: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#374151] no-underline transition-colors hover:text-[#111827] hover:underline hover:underline-offset-[3px]"
    >
      {name}
    </a>
  );
}

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  return (
    <section className={`${heroFont.className} flex flex-col overflow-x-clip bg-white pb-0`}>
      {/* Centered hero video — sits just below the fixed nav */}
      <div className="flex w-full justify-center px-4 pt-2 sm:px-6 sm:pt-3 md:px-8 md:pt-4 lg:px-12">
        <div className="w-full max-w-xl overflow-hidden bg-white">
          <video
            ref={videoRef}
            className="hero-top-video block h-auto w-full border-0 outline-none shadow-none"
            width={1568}
            height={464}
            src="/hero-top.mp4?v=4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Introductory video"
          />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center px-4 pb-10 pt-3 sm:px-6 sm:pt-4 md:px-8 md:pb-12 md:pt-4 lg:px-12 lg:pb-14 lg:pt-5">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-0 text-center">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2 sm:mb-6 sm:gap-3">
            <span className="inline-flex cursor-default select-none items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[11px] font-normal leading-tight text-gray-700 sm:px-4 sm:py-2 sm:text-sm">
              MHCID @ UW Seattle
            </span>
            <span className="inline-flex cursor-default select-none items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[11px] font-normal leading-tight text-gray-700 sm:px-4 sm:py-2 sm:text-sm">
              Open to full time roles
            </span>
          </div>

          <blockquote className="m-0 mb-3 w-full border-0 p-0 text-center [direction:ltr] sm:mb-4">
            <p className={`w-full text-center text-[clamp(1.05rem,3.8vw,1.7rem)] leading-snug tracking-[-0.01em] text-[#4b5563] [text-wrap:pretty] hyphens-none md:leading-[1.5] lg:leading-[1.55] ${caseSerif.className}`}>
              I'm a product designer with strengths in interaction design, validated through rigorous research.
            </p>
          </blockquote>
          <div className="[font-family:'General_Sans',ui-sans-serif,sans-serif] m-0 w-full space-y-3 text-center text-[17px] font-normal leading-relaxed tracking-[-0.01em] text-[#4b5563] [text-wrap:pretty] sm:text-[18px]">
            <p className="m-0">
              Designed at{" "}
              <CompanyInlineLink
                href="https://www.borngroup.com/about/tech-mahindra/"
                name="BORN"
              />{" "}
              and{" "}
              <CompanyInlineLink
                href="https://www.humanfactors.com"
                name="Human Factors International"
              />
              , contributing to how teams define problems, shape interactions, and ship products across B2B, B2C, and AI-driven spaces.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
