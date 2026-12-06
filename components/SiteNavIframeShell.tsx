"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type SiteNavIframeShellProps = {
  title: string;
  src: string;
  /** Wrapper background (Tailwind classes), e.g. bg-[#fafafa] */
  shellClassName?: string;
  /** Extra classes on iframe */
  iframeClassName?: string;
  /** Optional accessible name (in addition to title) */
  "aria-label"?: string;
  /** Grow iframe to fit scrollable document content (e.g. Writing / play grid) */
  autoHeight?: boolean;
};

const IFRAME_HEIGHT_MESSAGE = "portfolio-iframe-height";

/**
 * Site navbar + embedded HTML. Case studies use a viewport-locked iframe;
 * scrollable pages (Writing) use autoHeight so content is not clipped.
 */
export function SiteNavIframeShell({
  title,
  src,
  shellClassName,
  iframeClassName,
  "aria-label": ariaLabel,
  autoHeight = false,
}: SiteNavIframeShellProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState(720);
  const [iframeSrc, setIframeSrc] = useState(src);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    setIframeSrc(hash ? `${src}${hash}` : src);
  }, [src]);

  useEffect(() => {
    if (!autoHeight) return;

    function onMessage(event: MessageEvent) {
      if (event.data?.type !== IFRAME_HEIGHT_MESSAGE) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const nextHeight = Number(event.data.height);
      if (Number.isFinite(nextHeight) && nextHeight > 0) {
        setIframeHeight(nextHeight);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [autoHeight]);

  return (
    <>
      <Navbar />
      {autoHeight ? (
        <div className={`mt-14 flex flex-col ${shellClassName ?? "bg-white"}`}>
          <iframe
            ref={iframeRef}
            title={title}
            src={iframeSrc}
            aria-label={ariaLabel}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            style={{ height: `${iframeHeight}px` }}
            className={`block w-full border-0 outline-none focus:outline-none ${iframeClassName ?? ""}`}
          />
          <Footer />
        </div>
      ) : (
        <div
          className={`mt-14 h-[calc(100dvh-3.5rem)] w-full overflow-hidden ${shellClassName ?? "bg-white"}`}
        >
          <iframe
            ref={iframeRef}
            title={title}
            src={iframeSrc}
            aria-label={ariaLabel}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            className={`block h-full w-full border-0 outline-none focus:outline-none ${iframeClassName ?? ""}`}
          />
        </div>
      )}
    </>
  );
}
