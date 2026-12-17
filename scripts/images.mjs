// Converts source JPG/PNG images in public/img to WebP next to the originals (originals are kept as fallbacks).
//   npm run images
import fs from "node:fs"; import path from "node:path"; import sharp from "sharp";
const dir = path.resolve("public/img");
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(dir).filter(f => /\.(jpe?g|png)$/i.test(f))) {
  const out = f.replace(/\.(jpe?g|png)$/i, ".webp");
  await sharp(f).webp({ quality: 78, effort: 6 }).toFile(out);
  console.log(path.relative(process.cwd(), out), (fs.statSync(f).size / 1024).toFixed(0) + " KB →", (fs.statSync(out).size / 1024).toFixed(0) + " KB");
}
