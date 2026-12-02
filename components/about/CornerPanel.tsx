import { DM_Serif_Display } from "next/font/google";
import { AboutIpod } from "@/components/about/AboutIpod";
import { AboutPhotobooth } from "@/components/about/AboutPhotobooth";

const caseSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
});

/** General Sans (loaded in app/layout.tsx), the body face used across the case studies */
const labSans = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";

/** "my little corner." — iPod and photo booth with captions. Used on About (under the hero) and the Lab page. */
export function CornerPanel() {
  return (
    <div className="flex w-full flex-col items-center text-center">
      <h2
        className={`${caseSerif.className} mb-2 leading-[1.08] tracking-[-0.03em] text-gray-900`}
        style={{ fontSize: "clamp(22px, 2.8vw, 36px)", fontWeight: 400 }}
      >
        my little corner.
      </h2>
      <p className={`${labSans} mx-auto mb-6 max-w-2xl text-[clamp(14px,1.8vw,17px)] leading-[1.65] text-gray-600`}>
        These are my interaction design experiments, and I ended up having so much fun making and learning.
      </p>
      <div className="flex w-full flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-center lg:gap-3">
        <div className={`${labSans} max-w-[130px] text-center italic leading-[1.5] text-[#555] lg:text-right`}>
          <p className="text-[18px]">play me while you look around :)</p>
          <p className="mt-2 text-[16px] text-[#666]/85">i tried to recreate the first iPod i ever owned.</p>
        </div>
        <div className="flex w-full flex-col items-center md:w-auto">
          <AboutIpod />
        </div>
        <div className="flex w-full flex-col items-center md:w-auto">
          <AboutPhotobooth />
        </div>
        <div className={`${labSans} max-w-[130px] text-center italic leading-[1.5] text-[#555] lg:text-left`}>
          <p className="text-[18px]">the booth works take something with you</p>
          <p className="mt-2 text-[16px] text-[#666]/85">
            i&apos;m always the first to drag everyone to a photo booth. so i made one.
          </p>
        </div>
      </div>
    </div>
  );
}
