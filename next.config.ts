import type { NextConfig } from "next";

const config: NextConfig = {
  // The team writes AGENTS.md, so stop `next dev` from adding its own text to it.
  agentRules: false,
  // Addresses people are likely to guess.
  redirects: async () => [
    { source: "/stories", destination: "/#books", permanent: false },
    { source: "/share", destination: "/#family", permanent: false },
  ],
  experimental: { agentUpgrade: false },
};

export default config;
