"use client";

import { CursorHero } from "@/components/about/CursorHero";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ResumeContent } from "@/components/resume/ResumeContent";

/** General Sans (loaded in app/layout.tsx), the body face used across the case studies */
const generalSans = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";

export default function AboutPageClient() {
  return (
    <div className={`min-h-dvh bg-white text-gray-900 ${generalSans}`}>
      <Navbar />

      <main>
        <CursorHero />

        <section id="resume" className="scroll-mt-24 bg-white py-16 md:py-20">
          <ResumeContent />
        </section>
      </main>
      <Footer />
    </div>
  );
}
