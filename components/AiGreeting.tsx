"use client";

import { caseSerif } from "@/lib/fonts";
import { GREETING } from "@/content/modes";
import { useMode } from "@/components/ModeContext";
import RoleMenu from "@/components/RoleMenu";

/** AI mode hero text: "Hi, {role}" with the role as a menu button, the role's line, then a sub line. */
export default function AiGreeting() {
  const { role } = useMode();
  const copy = GREETING[role ?? "none"];

  return (
    <div className="flex w-full flex-col items-center text-center">
      <h1
        className={`m-0 text-[30px] font-normal leading-[1.15] text-[#141414] md:text-[44px] ${caseSerif.className}`}
      >
        <span className="block">
          Hi, <RoleMenu word={copy.word} />
        </span>
        <span className="block">{copy.line}</span>
      </h1>
      <p className="mx-auto mb-0 mt-5 max-w-[720px] text-[18px] leading-relaxed text-[#5C5C5C] [font-family:'General_Sans',ui-sans-serif,sans-serif] [text-wrap:pretty]">
        {copy.sub}
      </p>
    </div>
  );
}
