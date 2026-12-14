// Mirrors the universal-flashcard-app submodule's pronunciation clips into
// this project's `public/universal-audio/`, so they can be served here too.
//
// The submodule's pages are mounted as React components (see app/universal/),
// but importing a component brings none of its `public/` directory with it —
// Next only ever serves the `public/` of the project being built. The
// submodule asks for its clips at the absolute path `/audio/<lang>/<stem>.mp3`
// (its app/lib/speech.ts), and next.config.ts rewrites a request for that path
// to `/universal-audio/<lang>/<stem>.mp3` when this app has no clip of its own
// at the original path. That failure is silent by design: speech.ts treats a
// clip it cannot fetch as "no clip" and falls back to the Web Speech API, so a
// missing mirror shows up as the wrong voice in Chrome and Edge — which bundle
// voices — and as silence in Firefox, which has no voice for most of these
// languages to fall back to.
//
// Copying into a directory of its own, rather than merging into this app's
// own public/audio/: that directory is this app's own committed source of
// truth (its ja/ clips predate this submodule and are tracked in git), so a
// mirror that deletes whatever its source does not have — needed to drop a
// clip the submodule has since removed — must never run against it. Keeping
// the mirror in its own gitignored directory makes that safe regardless of
// what either side's clips are named.
//
// Copying rather than symlinking: Windows needs elevation for directory
// symlinks, and Next's static file serving does not follow them reliably.
//
// Run automatically before `dev`, `dev:lan`, and `build` via npm pre-scripts.
// The copy is generated output and is gitignored — the clips are committed in
// the submodule, which stays their only source of truth.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "universal-flashcard-app", "public", "audio");
const DEST = join(ROOT, "public", "universal-audio");

/** Every file under `dir`, as paths relative to it. */
function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full, base) : [relative(base, full)];
  });
}

if (!existsSync(SRC)) {
  // The submodule is not checked out. /universal will fail on its own
  // imports long before audio matters, so say what is wrong and let it get
  // there.
  console.warn(
    "sync-universal-audio: universal-flashcard-app/public/audio is missing.\n" +
      "  Run `git submodule update --init --recursive` to check the submodule out.",
  );
  process.exit(0);
}

mkdirSync(DEST, { recursive: true });

// `force` overwrites, so a regenerated clip replaces the stale copy. Clips are
// content-addressed by the text they speak, so editing a card yields a new
// filename rather than new bytes under the old one — but --force re-renders in
// the submodule's generator do rewrite a stem in place, and this handles that.
cpSync(SRC, DEST, { recursive: true, force: true });

// Copying alone never removes anything, so a clip deleted upstream would linger
// here forever and ship in the build. Prune whatever the source no longer has.
// Safe here specifically because DEST is this mirror's alone — nothing else
// ever writes into public/universal-audio/.
const wanted = new Set(walk(SRC));
let pruned = 0;
for (const name of walk(DEST)) {
  if (wanted.has(name)) continue;
  rmSync(join(DEST, name));
  pruned += 1;
}

const bytes = walk(DEST).reduce((sum, name) => sum + statSync(join(DEST, name)).size, 0);
console.log(
  `sync-universal-audio: ${wanted.size} clip(s), ${(bytes / 1_048_576).toFixed(1)} MiB` +
    (pruned > 0 ? `, ${pruned} stale file(s) removed` : ""),
);
