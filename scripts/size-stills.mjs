/** Writes each still at the widths the pages ask for, so no image is resized while a visitor waits. Run after npm run stills. */
import { mkdir, readdir } from "node:fs/promises";
import sharp from "sharp";

const widths = [320, 640, 960, 1440]; // Same list as in next.config.ts.
await mkdir("public/stills/sized", { recursive: true });
const files = (await readdir("public/stills")).filter((f) => f.endsWith(".webp"));
let made = 0;
for (const file of files) {
  const source = sharp(`public/stills/${file}`);
  const { width } = await source.metadata();
  await Promise.all(widths.filter((w) => w < width).map(async (w) => {
    await source.clone().resize({ width: w }).webp({ quality: 82, alphaQuality: 88 }).toFile(`public/stills/sized/${file.replace(".webp", `-${w}.webp`)}`);
    made++;
  }));
}
console.log(`${made} images written.`);
