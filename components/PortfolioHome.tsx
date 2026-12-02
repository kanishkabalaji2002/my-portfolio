"use client";

import Hero from "@/components/Hero";
import Projects from "@/components/Projects";

export default function PortfolioHome() {
  return (
    <>
      <Hero />
      <div className="px-4 pb-6 pt-6 sm:px-6 md:px-8 md:pb-8 md:pt-8 lg:px-12">
        <Projects />
      </div>
    </>
  );
}
