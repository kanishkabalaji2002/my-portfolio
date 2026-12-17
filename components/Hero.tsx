"use client";

import { useEffect, useRef } from "react";
import { HUMAN_HEADLINE } from "@/content/modes";
import { useMode } from "@/components/ModeContext";
import AiGreeting from "@/components/AiGreeting";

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
  const { isAi } = useMode();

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
    <section className="flex flex-col overflow-x-clip bg-white pb-0">
      {/* Centered hero video — sits just below the fixed nav */}
      <div className="flex w-full justify-center px-4 pt-14 sm:px-6 sm:pt-16 md:px-8 md:pt-20 lg:px-12 lg:pt-24">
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
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-0">
          {isAi ? (
            <AiGreeting />
          ) : (
          <div
            className="mx-auto w-full max-w-[34rem]"
            style={{
              fontFamily: "'General Sans', ui-sans-serif, sans-serif",
              fontSize: 20,
              fontWeight: 400,
              lineHeight: 1.625,
              letterSpacing: "-0.01em",
              color: "#4b5563",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: "0 0 1.25rem",
                width: "100%",
                textAlign: "center",
                fontWeight: 600,
                color: "#111827",
              }}
            >
              {HUMAN_HEADLINE}
            </p>
            <p style={{ margin: "0 0 0.5rem", width: "100%", textAlign: "center" }}>
              I&apos;ve designed with{" "}
              <CompanyInlineLink
                href="https://www.borngroup.com/about/tech-mahindra/"
                name="BORN"
              />
              ,{" "}
              <span className="whitespace-nowrap">
                <CompanyInlineLink
                  href="https://www.humanfactors.com"
                  name="Human Factors International"
                />
              </span>
              , and SafeYelli, asking &ldquo;but why?&rdquo; until it clicks.
            </p>
            <p style={{ margin: 0, width: "100%", textAlign: "center" }}>
              On weekdays I build my shower thoughts, and on weekends I eat my
              way through New York.
            </p>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
