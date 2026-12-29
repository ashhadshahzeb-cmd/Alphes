/** Tiles images on a flat background for a quick visual check: node scripts/contact-sheet.mjs out.png "#hex" cols width file... */
import sharp from "sharp";
const [out, bg, cols, width, ...files] = process.argv.slice(2);
const w = Number(width), n = Number(cols);
const tiles = await Promise.all(files.map((f) => sharp(f).resize({ width: w }).flatten({ background: bg }).png().toBuffer({ resolveWithObject: true })));
const h = Math.max(...tiles.map((t) => t.info.height));
await sharp({ create: { width: n * w, height: Math.ceil(tiles.length / n) * h, channels: 3, background: bg } })
  .composite(tiles.map((t, i) => ({ input: t.data, left: (i % n) * w, top: Math.floor(i / n) * h }))).png().toFile(out);
