import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const mark = Buffer.from(
  '<svg width="210" height="70"><text x="16" y="44" font-size="24" fill="white" fill-opacity=".58">ARGOSS</text></svg>',
);
export async function preview(bytes: Buffer) {
  const img = sharp(bytes, { limitInputPixels: 40000000, failOn: "warning" });
  const { format, width, height } = await img.metadata();
  if (
    !["jpeg", "png", "webp"].includes(format) ||
    Math.min(width, height) < 210
  )
    throw Error("Formato");
  return img
    .rotate()
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .composite([{ input: mark, tile: true }])
    .webp({ quality: 78 })
    .toBuffer();
}
export async function save(bytes: Buffer) {
  const data = await preview(bytes);
  const id = randomUUID();
  await mkdir(".local/photos", { recursive: true });
  await writeFile(".local/photos/" + id + ".original", bytes, { flag: "wx" });
  await writeFile(".local/photos/" + id + ".webp", data, { flag: "wx" });
  return id;
}
