"use client";

import Image from "next/image";
import { ME_BOOK_ENTRIES, type MeBookEntry } from "@/lib/aboutMeBookData";

const CARD_TAGS: Record<string, string> = {
  podcast: "Storytelling",
  bamboo: "Making",
  food: "Food",
  postcard: "Travel",
  mud: "Craft",
  joy: "Joy",
};

function cardTitle(entry: MeBookEntry): string {
  if (entry.kind === "food" || entry.kind === "joy") return entry.line1;
  return entry.title;
}

function CardMedia({ entry }: { entry: MeBookEntry }) {
  if (entry.kind === "video") {
    return (
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-black/5">
        <video autoPlay muted loop playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover">
          <source
            src={entry.src}
            type={
              entry.src.toLowerCase().endsWith(".mov")
                ? "video/quicktime"
                : "video/mp4"
            }
          />
          {entry.srcFallback ? (
            <source src={entry.srcFallback} type="video/quicktime" />
          ) : null}
        </video>
      </div>
    );
  }

  const src = entry.image;
  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-gray-100">
      <Image src={src} alt="" fill className="object-cover" sizes="320px" />
    </div>
  );
}

function StoryCard({ entry, duplicate }: { entry: MeBookEntry; duplicate?: boolean }) {
  const title = cardTitle(entry);
  const tag = CARD_TAGS[entry.id] ?? "Note";

  return (
    <article
      tabIndex={duplicate ? -1 : 0}
      className="w-[260px] shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20 focus-visible:ring-offset-2 sm:w-[300px]"
      aria-hidden={duplicate || undefined}
    >
      <CardMedia entry={entry} />
      <h3 className="mt-3 text-[15px] font-medium leading-snug tracking-[-0.01em] text-gray-900 sm:text-[16px]">
        {title}
      </h3>
      <span className="mt-2.5 inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium tracking-wide text-gray-600 sm:text-xs">
        {tag}
      </span>
    </article>
  );
}

/** Horizontal research-notes style marquee: right → left, pauses on hover. */
export function AboutMeStoriesGrid() {
  return (
    <div
      className="about-stories-marquee relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden"
      aria-label="Stories scrolling horizontally — hover to pause"
    >
      <div
        className="about-stories-marquee-track animate-marquee flex flex-row flex-nowrap items-start gap-5 px-4 py-1 sm:gap-6 sm:px-6 md:px-12"
        style={{ width: "max-content" }}
      >
        {ME_BOOK_ENTRIES.map((entry) => (
          <StoryCard key={entry.id} entry={entry} />
        ))}
        {ME_BOOK_ENTRIES.map((entry) => (
          <StoryCard key={`${entry.id}-dup`} entry={entry} duplicate />
        ))}
      </div>
    </div>
  );
}
