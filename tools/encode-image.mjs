// Generator: embeds entry.png into a self-contained main.ts.
//
// Why: the GitHub snapshot push used for this entry can only carry UTF-8
// text files, never binary, so the PNG cannot travel as its own file.
// This script reads entry.png, base64-encodes it, and writes a main.ts
// that holds the encoded bytes as chunked string literals and decodes
// them back to the exact same bytes at run time.
//
// Usage: node tools/encode-image.mjs   (run from the repository root)

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const pngBytes = readFileSync(join(repoRoot, "entry.png"));
const pngSha256 = createHash("sha256").update(pngBytes).digest("hex");
const base64 = pngBytes.toString("base64");

// Split the base64 payload into short lines so main.ts stays readable
// and diff-friendly: an array of 100-character string literals.
const CHUNK = 100;
const chunks = [];
for (let i = 0; i < base64.length; i += CHUNK) {
  chunks.push(base64.slice(i, i + CHUNK));
}
const chunkLines = chunks.map((c) => `  "${c}",`).join("\n");

const mainTs = `// One image that sums up the world's news of Thursday, 3 December 2026.
//
// The picture is a front-page-style collage of the day's biggest stories:
//
//   - An oil tanker ablaze in the Strait of Hormuz, the chokepoint of
//     global oil shipping, under the headline "TANKER ABLAZE IN HORMUZ".
//   - Kyiv struck again: a European capital skyline with a shattered
//     building and smoke rising after another strike on the city.
//   - Nepal declares 3,915 flood-missing dead: the Himalayan valley
//     villages still drowned by floodwater as the missing from the
//     floods are formally declared dead.
//   - November hottest ever recorded: +2.05\u00B0C — a thermometer over a
//     glowing red Earth, marking the warmest November on record.
//   - Missile debris hits Riyadh tower, 4 hurt: debris and smoke over
//     a modern glass office tower in the desert capital.
//   - Europa Clipper slingshots past Earth: NASA's probe swings by
//     Earth on its gravity-assist leg out to Jupiter and Europa.
//
// The PNG is embedded below as base64 (split into short string chunks)
// so this program is fully self-contained: the image bytes travel inside
// the repository as text, and running the program simply decodes them
// and writes the original picture, byte for byte, to /output/entry.png.
//
// Embedded image: ${pngBytes.length} bytes, sha256 ${pngSha256}.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.png";

// The picture, base64-encoded and split into 100-character chunks.
const PNG_BASE64_CHUNKS: string[] = [
${chunkLines}
];

function main(): void {
  const png = Buffer.from(PNG_BASE64_CHUNKS.join(""), "base64");
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, png);
  console.log(\`wrote \${OUTPUT_PATH} (\${png.length} bytes)\`);
}

main();
`;

writeFileSync(join(repoRoot, "main.ts"), mainTs, "utf8");
console.log(
  `main.ts written: ${Buffer.byteLength(mainTs, "utf8")} bytes, ` +
    `${chunks.length} base64 chunks, image sha256 ${pngSha256}`,
);
