import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['10.0.0.188'],
  // The universal-flashcard-app submodule is mounted at /universal (see
  // app/universal/); it asks for its clips at the absolute path
  // `/audio/<lang>/<stem>.mp3` (its app/lib/speech.ts), which under this app
  // resolves against *this* project's public/, not the submodule's own. Its
  // clips are mirrored by scripts/sync-universal-audio.mjs into
  // public/universal-audio/ instead of merging into public/audio/ directly,
  // so this app's own committed ja/ clips are never at risk of being
  // overwritten or pruned by that sync. A plain-array rewrite only applies
  // after the filesystem (public/, pages) has already been checked, so a
  // request this app's own public/audio/ can answer is served from there
  // first; only a miss (every non-ja language, and any ja clip this app
  // doesn't have) falls through to the mirrored copy.
  async rewrites() {
    return [
      {
        source: "/audio/:lang/:file",
        destination: "/universal-audio/:lang/:file",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "http://10.0.0.188",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
