"use client";

import { Inter } from "next/font/google";
import { CursorHero } from "@/components/about/CursorHero";
import { AboutIpod } from "@/components/about/AboutIpod";
import { AboutPhotobooth } from "@/components/about/AboutPhotobooth";
import { AboutMeStoriesGrid } from "@/components/about/AboutMeStoriesGrid";
import { SuperpowersTerminal } from "@/components/about/SuperpowersTerminal";
import Footer, { ContactSection } from "@/components/Footer";
import Navbar from "@/components/Navbar";

const cornerNoteFont = Inter({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
});

const aboutHeadingFont = Inter({
  subsets: ["latin"],
  weight: ["500"],
});

export default function AboutPageClient() {
  return (
    <div className="min-h-dvh bg-white text-gray-900">
      <Navbar />

      <main>
        <CursorHero />

        <section
          className="scroll-mt-24"
          aria-label="Superpowers"
        >
          <div className="mx-auto flex w-full max-w-7xl justify-center px-4 py-4 sm:px-6 md:px-12">
            <SuperpowersTerminal />
          </div>
        </section>

        <section
          className="scroll-mt-24"
          aria-label="Interactive playlist and photo booth"
        >
          <div className="mx-auto w-full max-w-7xl px-4 text-center sm:px-6 md:px-12">
            <h2
              className={`mb-3 leading-[1.08] tracking-[-0.03em] text-gray-900 ${aboutHeadingFont.className}`}
              style={{ fontSize: "clamp(22px, 2.8vw, 36px)", fontWeight: 500 }}
            >
              my little corner.
            </h2>
            <p className="mx-auto mb-6 max-w-3xl text-[clamp(14px,1.8vw,19px)] font-normal leading-[1.65] text-gray-600">
              These are my interaction design experiments, and I ended up having
              so much fun making and learning.
            </p>
          </div>
          <div className="mx-auto flex w-full max-w-7xl justify-center px-4 py-10 sm:px-6 md:px-12">
            <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-center lg:gap-6">
              <div className={`max-w-[160px] text-center leading-[1.5] text-[#555] lg:text-right ${cornerNoteFont.className}`}>
                <p className="text-[18px]">play me while you look around :)</p>
                <p className="mt-2 text-[16px] text-[#666]/85">
                  i tried to recreate the first iPod i ever owned.
                </p>
              </div>
              <div className="flex w-full flex-col items-center md:w-auto">
                <AboutIpod />
              </div>
              <div className="flex w-full flex-col items-center md:w-auto lg:mx-[30px]">
                <AboutPhotobooth />
              </div>
              <div className={`max-w-[160px] text-center leading-[1.5] text-[#555] lg:text-left ${cornerNoteFont.className}`}>
                <p className="text-[18px]">the booth works take something with you</p>
                <p className="mt-2 text-[16px] text-[#666]/85">
                  i&apos;m always the first to drag everyone to a photo booth. so i made one.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="cs"
          className="scroll-mt-24 bg-white py-16 md:py-24"
        >
          <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-12 ${aboutHeadingFont.className}`}>
            <p className="mb-3 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400">
              Things that make me, me
            </p>
            <h2
              className="mx-auto mb-10 max-w-3xl text-center text-[clamp(1.75rem,4vw,2.65rem)] font-semibold leading-tight tracking-[-0.02em] text-gray-900"
            >
              A few pieces of who I am.
            </h2>
            <p className="mx-auto mb-8 max-w-3xl text-center text-base leading-[1.7] text-gray-500">
              I think the best design instincts come from living curiously. These are some of the things that shaped mine.
            </p>
            <AboutMeStoriesGrid />
          </div>
        </section>

        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
