/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AboutIpod } from "@/components/about/AboutIpod";
import { AboutPhotobooth } from "@/components/about/AboutPhotobooth";
import { monoFont } from "@/lib/fonts";

/**
 * Lab grid: numbered monospace labels above each tile, tiles dealt across the columns
 * in order so the numbers read left to right. Tabs filter by category.
 * `ratio` is height / width of the tile, matched to the media so nothing is cropped.
 * `video` or `image` fills the tile. `opens` makes the tile clickable: the iPod player,
 * the photo booth, an image in a dialog, or a link to a page (external links open in a new tab).
 */
type LabOpens =
  | { type: "ipod" }
  | { type: "photobooth" }
  | { type: "image"; src: string; alt: string }
  | { type: "link"; href: string; label: string };

/** Opens that show inside the dialog (everything except page links). */
type LabDialogContent = Exclude<LabOpens, { type: "link" }>;

type LabCategory = "research" | "built" | "play";

type LabTile = {
  id: string;
  title: string;
  category: LabCategory;
  ratio: number;
  video?: string;
  /** Still image, copied into public as-is so its resolution is unchanged. */
  image?: string;
  opens?: LabOpens;
};

const LAB_TILES: LabTile[] = [
  {
    id: "illustration",
    title: "iPod · Interaction experiment",
    category: "play",
    ratio: 1.25,
    video: "/lab-ipod.mp4",
    opens: { type: "ipod" },
  },
  {
    id: "gouache-outside",
    title: "Interactive light interaction",
    category: "built",
    ratio: 1024 / 683,
    image: "/lab-jellyfish.jpg",
  },
  {
    id: "3d-model-crushing-a-can",
    title: "3D model · Crushing a can",
    category: "built",
    ratio: 876 / 1154,
    video: "/lab-3d-crushing-a-can.mp4",
  },
  {
    id: "generative-pattern",
    title: "The Met Origins · IEEE VIS 2026",
    category: "research",
    ratio: 1.25,
    video: "/lab-met-origins.mp4",
    opens: {
      type: "image",
      src: "/met-origins-poster.jpg",
      alt: "The Met Origins IEEE poster",
    },
  },
  {
    id: "venice",
    title: "Visualizing the Silence · IEEE VIS 2026",
    category: "research",
    ratio: 1.25,
    video: "/lab-visualizing-the-silence.mp4",
    opens: {
      type: "image",
      src: "/silence-poster.jpg",
      alt: "Visualizing the Silence IEEE poster",
    },
  },
  {
    id: "character-explorations",
    title: "Photo booth · Interaction experiment",
    category: "play",
    ratio: 1.25,
    video: "/lab-photo-booth.mp4",
    opens: { type: "photobooth" },
  },
  {
    id: "insect-illustrations",
    title: "Direct Manipulation · Vite plugin",
    category: "built",
    ratio: 1.25,
    video: "/lab-direct-manipulation.mp4",
    opens: {
      type: "link",
      href: "/direct-manipulation",
      label: "Open Direct Manipulation case study",
    },
  },
  {
    id: "persimmon-sketch",
    title: "Notelify · Claude AI",
    category: "built",
    ratio: 1.25,
    video: "/lab-notelify.mp4",
    opens: {
      type: "link",
      href: "/notelify",
      label: "Open Notelify case study",
    },
  },
  {
    id: "paper-explorations",
    title: "Bamboo sculpture",
    category: "built",
    ratio: 768 / 1024,
    image: "/lab-fish.jpg",
  },
  {
    id: "grab-a-seat",
    title: "Designing a board game",
    category: "built",
    ratio: 767 / 1024,
    image: "/lab-grab-a-seat.jpg",
  },
  {
    id: "mud-house",
    title: "Mud house",
    category: "built",
    ratio: 767 / 1024,
    image: "/lab-mud-house.jpg",
  },
  {
    id: "honey-b-process-reel",
    title: "Honey B · Process reel",
    category: "built",
    ratio: 1920 / 1080,
    video: "/lab-honey-b-process-reel.mp4",
  },
  {
    id: "christmas-tree",
    title: "Christmas tree",
    category: "built",
    ratio: 1920 / 1080,
    video: "/lab-christmas-tree.mp4",
  },
  {
    id: "acm-digital-library",
    title: "Unframed · VRST 2026",
    category: "research",
    ratio: 512 / 1390,
    video: "/lab-acm-digital-library.mp4",
    opens: {
      type: "link",
      href: "https://dl.acm.org/doi/10.1145/3822517.3849935?__cf_chl_tk=d8.qpuD0FjHSZ3L6XPo8.yxVF_uSOSt6OZr2DWTGKiY-1796230566-1.0.1.1-yuWZK7bLQSgF4GMWXKVRY_H.ZTYW9mtRMHDX5Td_864",
      label: "Open ACM Digital Library paper",
    },
  },
  {
    id: "medium-ai-workflow",
    title: "How AI tools are shaping my design workflow",
    category: "research",
    ratio: 571 / 1024,
    image: "/play/ai-design-workflow.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/how-ai-tools-are-shaping-and-shaking-my-design-workflow-7c3459acb9fa",
      label: "Read How AI tools are shaping my design workflow on Medium",
    },
  },
  {
    id: "medium-designing-for-everyone",
    title: "Designing for everyone",
    category: "research",
    ratio: 654 / 1344,
    image: "/play/designing-for-everyone.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/designing-for-everyone-why-taking-an-accessibility-course-changed-how-i-think-about-ux-b6525fa66838",
      label: "Read Designing for everyone on Medium",
    },
  },
  {
    id: "medium-ux-research-really",
    title: "What is UX research, really?",
    category: "research",
    ratio: 504 / 1024,
    image: "/play/ux-research-really.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/what-is-ux-research-really-4cf4bd8e917f",
      label: "Read What is UX research, really? on Medium",
    },
  },
  {
    id: "medium-ux-research-vs-design",
    title: "UX research and UX design",
    category: "research",
    ratio: 834 / 1024,
    image: "/play/ux-research-vs-ux-design.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/the-difference-between-ux-research-and-ux-design-6c9d659c46ce",
      label: "Read UX research and UX design on Medium",
    },
  },
  {
    id: "medium-mhcid-part-1",
    title: "Applying to MHCI+D at UW · Part 1",
    category: "research",
    ratio: 1600 / 1200,
    image: "/play/mhcid-uw-part1.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/applying-to-the-mhci-d-program-at-uw-part-1-4ec8de04bc01",
      label: "Read Applying to MHCI+D at UW, part 1 on Medium",
    },
  },
  {
    id: "medium-mhcid-part-2",
    title: "Applying to MHCI+D at UW · Part 2",
    category: "research",
    ratio: 767 / 1024,
    image: "/play/mhcid-uw-part2.png",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/applying-to-the-mhci-d-program-at-uw-part-2-ff9e96c1f892",
      label: "Read Applying to MHCI+D at UW, part 2 on Medium",
    },
  },
  {
    id: "medium-mhcid-hard-part",
    title: "Getting into MHCI+D was not the hard part",
    category: "research",
    ratio: 575 / 1024,
    image: "/play/mhcid-hard-part.jpg",
    opens: {
      type: "link",
      href: "https://medium.com/@kanishkabalaji2002/i-thought-getting-into-mhci-d-was-the-hard-part-i-was-wrong-f92baf38af42",
      label: "Read Getting into MHCI+D was not the hard part on Medium",
    },
  },
];

/**
 * The articles were appended, so the grid dealt them all into the bottom rows.
 * Drop one in at a steady interval so they sit among the other tiles. The order stays fixed.
 */
function weaveArticles(tiles: LabTile[]): LabTile[] {
  const articles = tiles.filter((tile) => tile.id.startsWith("medium-"));
  const rest = tiles.filter((tile) => !tile.id.startsWith("medium-"));
  const total = rest.length + articles.length;
  const articleAt = new Set(
    articles.map((_, index) =>
      Math.round(((index + 0.65) * total) / articles.length),
    ),
  );
  const mixed: LabTile[] = [];
  let restIndex = 0;
  let articleIndex = 0;
  for (let index = 0; index < total; index += 1) {
    if (articleAt.has(index) && articleIndex < articles.length) {
      mixed.push(articles[articleIndex]);
      articleIndex += 1;
    } else if (restIndex < rest.length) {
      mixed.push(rest[restIndex]);
      restIndex += 1;
    } else {
      mixed.push(articles[articleIndex]);
      articleIndex += 1;
    }
  }
  return mixed;
}

/**
 * Tiles that keep a fixed place in the grid (0-based), however the articles fall.
 * The 3D model tile sits third, so its label reads 03.
 */
const PINNED_TILE_POSITIONS: Record<string, number> = {
  "3d-model-crushing-a-can": 2,
};

function pinTiles(tiles: LabTile[]): LabTile[] {
  const rest = tiles.filter((tile) => !(tile.id in PINNED_TILE_POSITIONS));
  const pinned = Object.entries(PINNED_TILE_POSITIONS).sort(
    (a, b) => a[1] - b[1],
  );
  for (const [id, position] of pinned) {
    const tile = tiles.find((item) => item.id === id);
    if (tile) rest.splice(position, 0, tile);
  }
  return rest;
}

const MIXED_LAB_TILES = pinTiles(weaveArticles(LAB_TILES));

type FilterId = "all" | LabCategory;

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "research", label: "Research" },
  { id: "built", label: "Built" },
  { id: "play", label: "Play" },
];

const MONO_STYLE = {
  fontFamily: monoFont.style.fontFamily,
  fontSize: 11,
  letterSpacing: "0.04em",
  lineHeight: 1.4,
};

function useColumnCount(): number {
  const [count, setCount] = useState(4);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const medium = window.matchMedia("(min-width: 640px)");
    const update = () => setCount(wide.matches ? 4 : medium.matches ? 3 : 2);
    update();
    wide.addEventListener("change", update);
    medium.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      medium.removeEventListener("change", update);
    };
  }, []);

  return count;
}

/** Deals items across the columns in order, so numbers read left to right, row by row. */
function deal<T>(items: T[], columns: number): T[][] {
  const cols: T[][] = Array.from({ length: columns }, () => []);
  items.forEach((item, index) => {
    cols[index % columns].push(item);
  });
  return cols;
}

function LabDialog({
  content,
  onClose,
}: {
  content: LabDialogContent;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        content.type === "ipod"
          ? "iPod player"
          : content.type === "photobooth"
            ? "Photo booth"
            : content.alt
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-[520px] flex-col items-center overflow-y-auto pt-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-0 top-0 z-10 rounded-full bg-white px-3 py-1 text-[12px] font-medium text-gray-700 shadow"
        >
          Close
        </button>
        {content.type === "ipod" ? (
          <AboutIpod />
        ) : content.type === "photobooth" ? (
          <AboutPhotobooth />
        ) : (
          <img
            src={content.src}
            alt={content.alt}
            className="max-h-[85vh] w-auto max-w-full rounded-lg bg-white object-contain shadow-xl"
          />
        )}
      </div>
    </div>
  );
}

function TileMedia({
  tile,
  onOpen,
}: {
  tile: LabTile;
  onOpen: (content: LabDialogContent) => void;
}) {
  const frameClass = "relative block w-full overflow-hidden bg-[#eeeeea]";
  const frameStyle = { aspectRatio: `1 / ${tile.ratio}` };

  let media: ReactNode = null;
  if (tile.video) {
    media = (
      <video
        src={tile.video}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  } else if (tile.image) {
    media = (
      <img
        src={tile.image}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  } else {
    media = (
      <span
        className="absolute inset-0 flex items-end p-4 text-left text-[15px] leading-snug text-gray-900"
        style={{ fontFamily: "'General Sans', ui-sans-serif, sans-serif" }}
      >
        {tile.title}
      </span>
    );
  }

  if (!tile.opens) {
    return (
      <div className={frameClass} style={frameStyle}>
        {media}
      </div>
    );
  }

  const opens = tile.opens;

  if (opens.type === "link") {
    // External URLs open in a new tab; site routes stay in the same tab.
    if (/^https?:\/\//.test(opens.href)) {
      return (
        <a
          href={opens.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={opens.label}
          className={`${frameClass} cursor-pointer`}
          style={frameStyle}
        >
          {media}
        </a>
      );
    }
    return (
      <Link
        href={opens.href}
        aria-label={opens.label}
        className={`${frameClass} cursor-pointer`}
        style={frameStyle}
      >
        {media}
      </Link>
    );
  }

  const label =
    opens.type === "ipod"
      ? "Open the iPod player"
      : opens.type === "photobooth"
        ? "Open the photo booth"
        : `Open ${opens.alt}`;

  return (
    <button
      type="button"
      onClick={() => onOpen(opens)}
      aria-label={label}
      className={`${frameClass} cursor-pointer`}
      style={frameStyle}
    >
      {media}
    </button>
  );
}

export default function LabMasonry() {
  const columnCount = useColumnCount();
  const [filter, setFilter] = useState<FilterId>("all");
  const [dialog, setDialog] = useState<LabDialogContent | null>(null);

  // Numbers stay tied to each tile's place in the full list, so filtering never renumbers.
  const numbered = MIXED_LAB_TILES.map((tile, index) => ({
    tile,
    number: index + 1,
  })).filter(({ tile }) => filter === "all" || tile.category === filter);
  const columns = deal(numbered, columnCount);
  // On the full four-column grid, 17 and 18 would start a new row on the left.
  // Place them under 15 and 16 instead.
  if (filter === "all" && columnCount === 4 && columns.length === 4) {
    const seventeen = columns[0].find((item) => item.number === 17);
    const eighteen = columns[1].find((item) => item.number === 18);
    if (seventeen && eighteen) {
      columns[0] = columns[0].filter((item) => item.number !== 17);
      columns[1] = columns[1].filter((item) => item.number !== 18);
      columns[2].push(seventeen);
      columns[3].push(eighteen);
    }
  }

  // Keep Christmas tree directly under Designing a board game.
  {
    const boardCol = columns.findIndex((col) =>
      col.some((item) => item.tile.id === "grab-a-seat"),
    );
    const treeCol = columns.findIndex((col) =>
      col.some((item) => item.tile.id === "christmas-tree"),
    );
    if (boardCol >= 0 && treeCol >= 0) {
      const tree = columns[treeCol].find(
        (item) => item.tile.id === "christmas-tree",
      );
      if (tree) {
        columns[treeCol] = columns[treeCol].filter(
          (item) => item.tile.id !== "christmas-tree",
        );
        const boardIdx = columns[boardCol].findIndex(
          (item) => item.tile.id === "grab-a-seat",
        );
        columns[boardCol].splice(boardIdx + 1, 0, tree);
      }
    }
  }

  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <div
        role="tablist"
        aria-label="Filter lab work"
        className="mb-8 flex flex-wrap gap-x-6 gap-y-2"
      >
        {FILTERS.map((item) => {
          const active = item.id === filter;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item.id)}
              className={`uppercase transition-colors ${
                active
                  ? "font-bold text-gray-900"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              style={MONO_STYLE}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-start" style={{ gap: 16 }}>
        {columns.map((column, colIndex) => (
          <div
            key={colIndex}
            className="flex min-w-0 flex-1 flex-col"
            style={{ gap: 24 }}
          >
            {column.map(({ tile, number }) => (
              <figure key={tile.id} className="m-0">
                <figcaption
                  className="mb-2 uppercase text-gray-500"
                  style={MONO_STYLE}
                >
                  {String(number).padStart(2, "0")}. {tile.title}
                </figcaption>
                <TileMedia tile={tile} onOpen={setDialog} />
              </figure>
            ))}
          </div>
        ))}
      </div>

      {dialog ? (
        <LabDialog content={dialog} onClose={() => setDialog(null)} />
      ) : null}
    </section>
  );
}
