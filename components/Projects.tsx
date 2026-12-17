"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { monoFont } from "@/lib/fonts";
import { publicBlobVideo } from "@/lib/publicBlobVideos";
import { projectsForLens } from "@/lib/portfolioLens";
import { ROLE_ORDER, type ViewKey } from "@/content/modes";
import { useMode } from "@/components/ModeContext";
import ScoutCardVideo from "@/components/ScoutCardVideo";
import {
  SpotlightImagePlaceholder,
  SpotlightVideoPlaceholder,
} from "@/components/ProjectMediaPlaceholder";

interface Project {
  id: number;
  shortTitle: string;
  /** Shown under the title on the card, e.g. "2026" or "Jan – Aug 2026". */
  date?: string;
  description: string;
  link: string;
  newTab?: boolean;
  comingSoon?: boolean;
  image?: string;
  video?: string;
  /** Static thumbnail shown until hover; video plays on hover when set. */
  poster?: string;
  mediaPlaceholder?: "image" | "video";
  /** Plays muted and looping on its own instead of on hover. */
  autoplay?: boolean;
  tags?: string[];
  mediaBg?: string;
}


const SAFEYELLI_WORK_CARD_MP4 = "/safeyelli-work-card-recording.mp4";
const COPART_WORK_CARD_VIDEO = "/copart-work-card-recording-v3.mp4";
const NOTELIFY_WORK_CARD_MP4 = "/notelify-work-card-recording.mp4";
const DIRECT_MANIPULATION_HERO = "/direct-manipulation-hero.mp4";
const WROTEBACK_WORK_CARD_MP4 = "/wroteback-work-card-intro.mp4";
const TELEFONICA_LOCKUP_BG = "#0066FF";

const MINI_GOLF_YOUTUBE_EMBED =
  "https://www.youtube.com/embed/Q-DxdNfsdSo?autoplay=1&mute=1&loop=1&playlist=Q-DxdNfsdSo&playsinline=1&controls=0&modestbranding=1&rel=0";
const MINI_GOLF_YOUTUBE_WATCH = "https://www.youtube.com/watch?v=Q-DxdNfsdSo";


const projects: Project[] = [
  {
    id: 13,
    shortTitle: "Wroteback",
    date: "2026",
    description:
      "Designing a job search workspace that learns from every application. It shows who replies, when to stop waiting, and what gets callbacks.",
    video: WROTEBACK_WORK_CARD_MP4,
    poster: "/wroteback-work-card-poster.jpg",
    autoplay: true,
    link: "/wroteback",
    mediaBg: "#f7f7f5",
  },
  {
    id: 11,
    shortTitle: "CashForCars",
    date: "2026",
    description: "Redesigning the offer flow to drive vehicle acquisition",
    video: COPART_WORK_CARD_VIDEO,
    poster: "/copart-work-card-poster-v4.jpg",
    link: "/copart",
    tags: ["UX Research", "Prototyping", "Service Design", "Capstone"],
    mediaBg: "#2059CC",
  },
  {
    id: 1,
    shortTitle: "SafeYelli",
    date: "2021 – 2023",
    description:
      "Led end-to-end design for map-first safety reporting; live scale includes 25K+ safety reports from the community.",
    image: "/safeyelli3.png",
    video: SAFEYELLI_WORK_CARD_MP4,
    poster: "/safeyelli-work-card-poster.png",
    link: "/safeyelli",
    tags: ["Data Analysis", "Service Design", "User Research"],
    mediaBg: "#fafafa",
  },
  {
    id: 3,
    shortTitle: "Notelify",
    description:
      "Led UX research, iterative design, and AI integration for a note-taking tool built around how students actually study.",
    video: NOTELIFY_WORK_CARD_MP4,
    poster: "/notelify-work-card-poster.jpg",
    link: "/notelify",
    tags: ["User Research", "User Testing", "Figma", "Claude AI"],
    mediaBg: "#f5f4f0",
  },
  {
    id: 9,
    shortTitle: "Scout",
    date: "2025",
    description:
      "Owned design and build end to end: interaction model, in-tab analysis flow, and shipping to the Chrome Web Store.",
    poster: "/scout-work-card-poster.jpg",
    link: "/scout",
    tags: ["Chrome Extension", "Gemini AI", "Competitive UX", "Chrome Web Store"],
    mediaBg: "#0f172a",
  },
  {
    id: 5,
    shortTitle: "Adding Google Pay to payment methods",
    date: "2025",
    description:
      "I designed for adoption of a new payment method in a system where users resist change.",
    video: "/google-pay-project-card.mp4",
    poster: "/google-pay-card-poster.jpg",
    autoplay: true,
    link: "/telefonica",
    tags: ["Google Pay", "Payment UX", "Design systems", "Figma"],
    mediaBg: TELEFONICA_LOCKUP_BG,
  },
  {
    id: 6,
    shortTitle: "Subtle: Surfacing What Users Don't Say",
    description:
      "Designing and building a multimodal research tool solo, exploring how face, pointer, speech, and session data can surface friction.",
    video: publicBlobVideo("subtle_hmdhjr.mov"),
    poster: "/subtle-work-card-poster.jpg",
    link: "/signalux",
    tags: ["Next.js", "User testing", "Behavioral signals", "Speech-to-text"],
    mediaBg: "#0c0c0c",
  },
  {
    id: 12,
    shortTitle: "Direct Manipulation",
    description:
      "A browser inspector for editing live UI: toggle with a hotkey, tweak styles and copy in place, and write changes back to source files.",
    video: DIRECT_MANIPULATION_HERO,
    poster: "/direct-manipulation-hero-poster.png",
    link: "/direct-manipulation",
    tags: ["Vite plugin", "Live preview", "CSS writeback", "MCP"],
    mediaBg: "#ffffff",
  },
  {
    id: 14,
    shortTitle: "Automatic top-up",
    date: "2025",
    description:
      "Redesigned automatic top-up so prepaid customers set it once and never run out of credit.",
    video: "/topup-project-card.mp4",
    poster: "/topup-card-poster.jpg",
    autoplay: true,
    link: "/topup",
    mediaBg: "#e8ebf4",
  },
];


function HoverPlayVideo({
  src,
  poster,
  label,
  objectPosition = "center center",
  objectFit = "cover",
}: {
  src: string;
  poster: string;
  label: string;
  objectPosition?: string;
  objectFit?: "cover" | "contain";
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

  return (
    <>
      <Image
        src={poster}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className={`absolute inset-0 z-[1] transition-opacity duration-150 ${
          objectFit === "contain" ? "object-contain object-center" : "object-cover"
        } ${playing ? "opacity-0" : "opacity-100"}`}
        style={{ objectPosition }}
        aria-hidden
      />
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        className={`absolute inset-0 z-0 h-full w-full ${
          objectFit === "contain" ? "object-contain" : "object-cover"
        }`}
        style={{ objectPosition }}
      >
        <source src={src} type={src.endsWith(".mov") ? "video/quicktime" : "video/mp4"} />
      </video>
    </>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  const isScout = project.id === 9;
  const isTelefonica = project.id === 5;
  const bg = project.mediaBg ?? "#fafafa";
  const poster = project.poster ?? project.image;

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden"
      style={{ background: bg }}
    >
      {project.autoplay && project.video ? (
        <video
          src={project.video}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`${project.shortTitle} preview`}
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />
      ) : isScout ? (
        <ScoutCardVideo poster={project.poster ?? "/scout-work-card-poster.jpg"} />
      ) : project.video && poster ? (
        <HoverPlayVideo
          src={project.video}
          poster={poster}
          label={`${project.shortTitle} preview`}
        />
      ) : project.image ? (
        <Image
          src={project.image}
          alt={`${project.shortTitle} preview`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={
            isTelefonica
              ? "object-contain object-center p-4"
              : "object-cover object-center"
          }
          style={isTelefonica ? { background: TELEFONICA_LOCKUP_BG } : undefined}
        />
      ) : project.mediaPlaceholder === "video" ? (
        <SpotlightVideoPlaceholder title={project.shortTitle} />
      ) : (
        <SpotlightImagePlaceholder
          title={project.shortTitle}
          subtitle="Case study media"
        />
      )}
    </div>
  );
}

type WorkItem = { project: Project; tagline?: string };

/** Human view: the Product lens. Role views: the role's lead cards in order, then the rest of Product. */
function itemsForView(view: ViewKey): WorkItem[] {
  const productOrder = projectsForLens(projects, "product");
  if (view === "human") return productOrder.map((project) => ({ project }));

  const byId = new Map(projects.map((p) => [p.id, p] as const));
  const lead: WorkItem[] = [];
  for (const { id, tagline } of ROLE_ORDER[view]) {
    const project = byId.get(id);
    if (project) lead.push({ project, tagline });
  }
  const leadIds = new Set(lead.map((item) => item.project.id));
  const rest = productOrder
    .filter((project) => !leadIds.has(project.id))
    .map((project) => ({ project }));
  return [...lead, ...rest];
}

export default function Projects() {
  const { activeView, changeCount } = useMode();
  const items = useMemo(() => itemsForView(activeView), [activeView]);

  return (
    <section
      id="work"
      className="scroll-mt-20 pb-12 sm:scroll-mt-24"
      style={{ overflow: "hidden", background: "#ffffff", paddingTop: 0 }}
    >
      <div className="mx-auto w-full max-w-7xl px-0 sm:px-4 md:px-8 lg:px-12">
        <div className="w-full max-w-[1200px]">
          <div
            className="relative z-0 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 md:gap-6"
            style={{ isolation: "isolate" }}
          >
            {items.map(({ project, tagline }, index) => {
              const card = (
                <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-300 ease-out group-hover:shadow-[0_10px_32px_rgba(0,0,0,0.1)]">
                  <ProjectMedia project={project} />
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className="[font-family:'General_Sans',ui-sans-serif,sans-serif] text-[1.25rem] font-semibold tracking-tight text-gray-950 sm:text-[1.4rem]"
                        style={{ letterSpacing: "-0.02em" }}
                      >
                        {project.shortTitle}
                      </h3>
                      {project.date ? (
                        <p
                          className="shrink-0 whitespace-nowrap text-[13px] font-normal uppercase"
                          style={{
                            fontFamily: monoFont.style.fontFamily,
                            letterSpacing: "0.08em",
                            color: "#8A8A8A",
                          }}
                        >
                          {project.date}
                        </p>
                      ) : null}
                    </div>
                    <p className="[font-family:'General_Sans',ui-sans-serif,sans-serif] mt-2 text-[15px] leading-relaxed text-gray-600 sm:text-base">
                      {tagline ?? project.description}
                    </p>
                  </div>
                </article>
              );

              if (project.comingSoon) {
                return (
                  <div key={project.id} className="group opacity-70" aria-disabled>
                    {card}
                  </div>
                );
              }

              return (
                <Link
                  key={`${changeCount}-${project.id}`}
                  href={project.link}
                  className={`group block${changeCount > 0 ? " mode-card-in" : ""}`}
                  style={{
                    textDecoration: "none",
                    ...(changeCount > 0 ? { animationDelay: `${index * 60}ms` } : {}),
                  }}
                  {...(project.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-label={`Open ${project.shortTitle} case study`}
                >
                  {card}
                </Link>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
