"use client";

import { Inter } from "next/font/google";

import WhereIveLived from "@/components/WhereIveLived";

const footerFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const FOOTER_EMAIL = "kanishkabalaji2002@gmail.com";
export const FOOTER_LINKEDIN = "https://linkedin.com/in/kanishkabalaji";
export const FOOTER_MEDIUM = "https://medium.com/@kanishkabalaji2002";

export default function Footer() {
  return (
    <footer className={`bg-white pb-0 pt-8 sm:pt-12 ${footerFont.className}`}>
      <WhereIveLived>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a
            href={`mailto:${FOOTER_EMAIL}`}
            className="text-sm font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            {FOOTER_EMAIL}
          </a>
          <a
            href={FOOTER_LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            LinkedIn
          </a>
          <a
            href={FOOTER_MEDIUM}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            Medium
          </a>
        </div>
      </WhereIveLived>
    </footer>
  );
}

/** @deprecated Use Footer — kept for existing imports */
export function ContactSection() {
  return <Footer />;
}
