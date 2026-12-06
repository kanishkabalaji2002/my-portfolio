"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { RESUME_PDF_URL } from "@/lib/resumeUrl";
import type { WorkLens } from "@/lib/portfolioLens";
import { monoFont } from "@/lib/fonts";
import ModeToggle from "@/components/ModeToggle";
import { parseWorkLensParam } from "@/lib/portfolioLens";
import { readScoutReturnLens } from "@/lib/scoutReturnLens";

/** Match `public/play.html`: `/about` and `/about/` both count as About. */
function normalizePath(pathname: string | null): string {
  if (!pathname) return "";
  let p = pathname;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p;
}

type NavbarChromeProps = {
  workHref: string;
};

function NavbarChrome({ workHref }: NavbarChromeProps) {
  const path = normalizePath(usePathname());

  const isWork = path === "/";
  const isPlay = path === "/play";
  const isAbout = path === "/about";

  const tabBaseClass =
    "inline-flex shrink-0 items-center rounded-full px-2.5 py-2 text-xs font-normal transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] sm:px-4 sm:text-sm";
  const activeTabClass = "font-bold text-gray-900";
  const inactiveTabClass = "text-gray-500 hover:bg-gray-50 hover:text-gray-900";

  const routeTabClass = (routeActive: boolean) =>
    `${tabBaseClass} ${routeActive ? activeTabClass : inactiveTabClass}`;

  const routeAriaCurrent = (routeActive: boolean) => (routeActive ? ("page" as const) : undefined);

  /** Nav tabs use Geist Mono to match the Lab labels. */
  const tabFontStyle = { fontFamily: monoFont.style.fontFamily };

  return (
    <nav
      className="fixed top-0 right-0 left-0 z-50 overflow-visible bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-1 overflow-visible px-4 py-3 sm:gap-2 sm:px-6 sm:py-4 md:px-12">
        <Link
          href={workHref}
          className={routeTabClass(isWork)}
          style={tabFontStyle}
          aria-current={routeAriaCurrent(isWork)}
        >
          Work
        </Link>
        <Link
          href="/play"
          className={`${routeTabClass(isPlay)} whitespace-nowrap`}
          style={tabFontStyle}
          aria-current={routeAriaCurrent(isPlay)}
        >
          Lab
        </Link>

        <ModeToggle />

        <Link
          href="/about"
          className={routeTabClass(isAbout)}
          style={tabFontStyle}
          aria-current={routeAriaCurrent(isAbout)}
        >
          About
        </Link>

        <a
          href={RESUME_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={routeTabClass(false)}
          style={tabFontStyle}
        >
          Resume
        </a>
      </div>
    </nav>
  );
}

/** Reads `/scout?lens=` + sessionStorage after mount so SSR matches first client paint (hydration-safe). */
function NavbarLensBridge() {
  const searchParams = useSearchParams();
  const path = normalizePath(usePathname());
  const [storedLens, setStoredLens] = useState<WorkLens | null>(null);

  useEffect(() => {
    if (path !== "/scout") {
      setStoredLens(null);
      return;
    }
    setStoredLens(readScoutReturnLens());
  }, [path]);

  const urlLens = path === "/scout" ? parseWorkLensParam(searchParams.get("lens")) : null;
  const returnLens = path === "/scout" ? storedLens ?? urlLens : null;
  const workHref = returnLens ? `/?lens=${returnLens}#work` : "/#work";
  return <NavbarChrome workHref={workHref} />;
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarChrome workHref="/#work" />}>
      <NavbarLensBridge />
    </Suspense>
  );
}
