import type { NextConfig } from "next";

const config: NextConfig = {
  // The team writes AGENTS.md, so stop `next dev` from adding its own text to it.
  agentRules: false,
  devIndicators: false,
  experimental: { agentUpgrade: false },
};

export default config;
