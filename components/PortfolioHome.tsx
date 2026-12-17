"use client";

import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
export default function PortfolioHome() {
  return (
    <>
      <Hero />
      <div className="px-4 pb-6 pt-16 sm:px-6 sm:pt-20 md:px-8 md:pb-8 md:pt-24 lg:px-12 lg:pt-28">
        <Projects />
      </div>
    </>
  );
}
