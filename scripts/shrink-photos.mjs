// Shrinks oversized photos in public/ in place, so camera originals (often 10-25 MB) don't bloat
// every deploy or make the image optimizer chew through a 6000px JPEG on each cache miss.
//
// Run with: node scripts/shrink-photos.mjs
//
// Caps the long edge at 3840px, the largest width next/image ever serves (deviceSizes in
// next.config.ts), so nothing visitors see gets any softer. Keeps each file's name and format so
// site.ts paths don't change, bakes in the camera's EXIF rotation and drops the rest of the
// metadata (including GPS). Files that wouldn't get smaller are left alone, so re-running is safe.
// The full-size headshots in public/Headshots/ are skipped: crop-headshots.mjs reads them.

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ROOT = "public";
const MAX_EDGE = 3840;
const SKIP_DIRS = new Set([path.join(ROOT, "Headshots")]);

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(jpe?g|png)$/i.test(entry.name) && !SKIP_DIRS.has(dir)) yield full;
  }
}

let before = 0;
let after = 0;

for (const file of walk(ROOT)) {
  const input = fs.readFileSync(file);
  const isPng = /\.png$/i.test(file);
  let pipeline = sharp(input).rotate().resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true });
  pipeline = isPng
    ? pipeline.png({ compressionLevel: 9, palette: false })
    : pipeline.jpeg({ quality: 85, mozjpeg: true });
  const output = await pipeline.toBuffer();

  before += input.length;
  if (output.length < input.length * 0.9) {
    fs.writeFileSync(file, output);
    after += output.length;
    console.log(`${(input.length / 1e6).toFixed(1)} MB -> ${(output.length / 1e6).toFixed(1)} MB  ${file}`);
  } else {
    after += input.length;
  }
}

console.log(`\nTotal: ${(before / 1e6).toFixed(0)} MB -> ${(after / 1e6).toFixed(0)} MB`);
