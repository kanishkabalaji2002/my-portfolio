"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Work card only; case study still uses `scout-hero-screen-recording-2026-04-15.mp4`. */
const SCOUT_CARD_VIDEO_MP4 = "/scout-work-card-recording.mp4";

/** Fills the parent (position: relative). Shows poster until hover; then plays video. */
export default function ScoutCardVideo({
  poster = "/scout-work-card-poster.jpg",
}: {
  poster?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Plays on its own (muted, looping); the poster fades out once a frame paints.
    const onPlaying = () => setPlaying(true);
    video.addEventListener("playing", onPlaying);
    void video.play().catch(() => {});

    return () => {
      video.removeEventListener("playing", onPlaying);
    };
  }, []);

  const mediaStyle = {
    position: "absolute" as const,
    top: "50%",
    left: "50%",
    width: "100%",
    height: "100%",
    minHeight: "100%",
    transform: "translate(-50%, -50%) scale(1.34)",
    transformOrigin: "center center",
    objectFit: "cover" as const,
    objectPosition: "center 62%",
  };

  return (
    <>
      <Image
        src={poster}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        aria-hidden
        className={`z-[1] transition-opacity duration-150 ${playing ? "opacity-0" : "opacity-100"}`}
        style={mediaStyle}
      />
      <video
        ref={videoRef}
        className="scout-card-video z-0"
        tabIndex={-1}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Screen recording: Scout extension on a web page"
        style={{
          ...mediaStyle,
          border: "none",
          outline: "none",
          boxShadow: "none",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        <source src={SCOUT_CARD_VIDEO_MP4} type="video/mp4" />
      </video>
    </>
  );
}
