"use client";

import { dmMono } from "@/lib/fonts";
import { useMode } from "@/components/ModeContext";
import Sparkle from "@/components/Sparkle";

/** The role dialog hands focus back to this button when it closes. */
export const MODE_TOGGLE_ID = "mode-toggle";

/** Logo switch: "kb" knob is Human mode, sparkle knob is AI mode. */
export default function ModeToggle() {
  const { isAi, setAi } = useMode();
  const monoStyle = { fontFamily: dmMono.style.fontFamily };

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        id={MODE_TOGGLE_ID}
        type="button"
        role="switch"
        aria-checked={isAi}
        aria-label="Switch between Human and AI mode"
        onClick={() => setAi(!isAi)}
        className="relative inline-flex h-11 w-[68px] shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-full transition-colors duration-[250ms] motion-reduce:transition-none"
          style={{ backgroundColor: isAi ? "#141414" : "#D9D9D9" }}
        />
        <span
          aria-hidden="true"
          className="absolute left-1 top-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
          style={{ transform: `translate(${isAi ? 32 : 0}px, -50%)` }}
        >
          {isAi ? (
            <Sparkle />
          ) : (
            <span className="text-[11px] font-medium leading-none text-[#141414]" style={monoStyle}>
              kb
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
