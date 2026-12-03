import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // KanishkAI reads its briefing at runtime, so make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/ask": ["./content/kb/prompt.md"],
  },
};

export default nextConfig;
