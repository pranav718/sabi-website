import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  devIndicators: false,
  agentRules: false,
  experimental: {
    // Development upgrade reminders also write to AGENTS.md.
    agentUpgrade: process.env.NODE_ENV === "development" ? false : "security",
  },
};

export default config;
