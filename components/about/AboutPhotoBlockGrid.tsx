"use client";

import Image from "next/image";

type Tile = {
  id: string;
  className: string;
  imageSrc: string;
  objectPosition?: string;
};

const TILES: Tile[] = [
  { id: "t1", className: "col-[2/3] row-[1/2]", imageSrc: "/about-grid-1.png", objectPosition: "50% 18%" },
  { id: "t2", className: "col-[3/5] row-[1/2]", imageSrc: "/about-grid-3.png", objectPosition: "36% 34%" },
  { id: "t3", className: "col-[1/2] row-[2/3]", imageSrc: "/about-grid-2.png", objectPosition: "52% 24%" },
  { id: "t4", className: "col-[2/5] row-[2/3]", imageSrc: "/about-grid-1.png", objectPosition: "52% 44%" },
  { id: "t5", className: "col-[5/6] row-[2/4]", imageSrc: "/about-grid-2.png", objectPosition: "50% 55%" },
  { id: "t6", className: "col-[6/9] row-[2/3]", imageSrc: "/about-grid-3.png", objectPosition: "56% 46%" },
  { id: "t7", className: "col-[1/4] row-[3/4]", imageSrc: "/about-grid-3.png", objectPosition: "30% 40%" },
  { id: "t8", className: "col-[4/5] row-[3/5]", imageSrc: "/about-grid-1.png", objectPosition: "48% 70%" },
  { id: "t9", className: "col-[5/8] row-[3/4]", imageSrc: "/about-grid-2.png", objectPosition: "55% 43%" },
  { id: "t10", className: "col-[8/9] row-[3/4]", imageSrc: "/about-grid-1.png", objectPosition: "56% 36%" },
  { id: "t11", className: "col-[6/7] row-[4/5]", imageSrc: "/about-grid-3.png", objectPosition: "64% 56%" },
  { id: "t12", className: "col-[7/8] row-[4/5]", imageSrc: "/about-grid-2.png", objectPosition: "40% 70%" },
];

export function AboutPhotoBlockGrid() {
  return (
    <section className="bg-white px-4 pb-12 pt-28 sm:px-6 md:px-12 md:pt-32" aria-label="Photo grid">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mx-auto grid w-full max-w-[700px] grid-cols-8 grid-rows-4 gap-[3px] bg-white">
          {TILES.map((tile) => (
            <div key={tile.id} className={`${tile.className} relative min-h-[44px] overflow-hidden`} aria-hidden>
              <Image
                src={tile.imageSrc}
                alt=""
                fill
                sizes="(max-width: 768px) 95vw, 700px"
                className="object-cover"
                style={{ objectPosition: tile.objectPosition ?? "50% 50%" }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
