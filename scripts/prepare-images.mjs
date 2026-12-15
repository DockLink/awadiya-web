// Converts original photos (HEIC/HEIF/JPG) into web-ready JPEGs listed in image-manifest.mjs.
// Needs macOS (uses `sips` to decode HEIC). Usage: node scripts/prepare-images.mjs [--force]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { manifest } from "./image-manifest.mjs";

const force = process.argv.includes("--force");
const roots = ["assets/originals", "public/images"];
const root = roots.find((r) => existsSync(r));
const tmp = mkdtempSync(path.join(tmpdir(), "avadiya-img-"));

let made = 0;
for (const item of manifest) {
  const out = path.join("public/images", item.out);
  if (existsSync(out) && !force) continue;
  const src = path.join(root, item.src);
  if (!existsSync(src)) {
    console.warn("missing original:", src);
    continue;
  }
  const decoded = path.join(tmp, "decoded.jpg");
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "95", src, "--out", decoded], { stdio: "ignore" });
  mkdirSync(path.dirname(out), { recursive: true });
  const img = sharp(decoded).rotate();
  if (item.og) {
    await img.resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  } else {
    const max = item.max ?? 1800;
    await img
      .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toFile(out);
  }
  console.log("wrote", out);
  made++;
}
rmSync(tmp, { recursive: true, force: true });
console.log(made ? `${made} image(s) written.` : "Nothing to do (use --force to rebuild).");
