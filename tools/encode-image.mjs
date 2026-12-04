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
// The picture is a dense newspaper front page — "THE WORLD IN ONE DAY" —
// packing the whole day into a single frame: 13 illustrated story cards
// plus a column of 16 one-line briefs, every item carrying a headline,
// a dateline and its source. The drawn stories:
//
//   - Kyiv mall strike: Russian missiles hit a shopping centre in the
//     Obolon district, killing at least four — the lead story.
//   - November hottest ever recorded: +2.05\u00B0C above preindustrial,
//     a preliminary Copernicus record for the month.
//   - India 850-seat bill: Delhi moves to expand parliament to 850
//     seats in a sweeping delimitation shake-up.
//   - Hormuz tanker mine claim: Tehran says a tanker struck a sea mine
//     on an "unauthorized" southern route out of the strait.
//   - Kim ends China visit: North Korea's leader wraps up his Beijing
//     trip with pledges of deeper ties.
//   - Mauritania boat toll: dozens of migrants dead after a boat
//     capsizes off the West African coast.
//   - US jobless claims: weekly filings come in below forecast.
//   - EU visa curb: Brussels tightens visa rules for third countries
//     that refuse to take back rejected migrants.
//   - Nvidia Senate hearing: Jensen Huang faces senators' questions
//     over AI chip sales to China.
//   - Gaza tent floods: winter rain swamps the tents of displaced
//     families across the strip.
//   - Nepal declares 3,915 flood-missing dead: the missing from the
//     floods are formally declared dead.
//   - Missile debris hits Riyadh tower, 4 hurt: debris from an
//     intercepted missile damages an office tower in the capital.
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
