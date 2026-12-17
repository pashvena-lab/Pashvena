// Serves dist/ locally with the same rewrites as Vercel (/collection → designer page). Run `npm run build` first.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve("dist"), port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon" };
const rewrites = { "/collection": "/designer/index.html", "/collection/": "/designer/index.html", "/collections": "/index.html", "/collections/": "/index.html" };
http.createServer((q, r) => {
  let p = rewrites[q.url.split("?")[0]] || decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("Not found"); }
  r.setHeader("Content-Type", types[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log(`http://localhost:${port}  (API routes need \`vercel dev\`)`));
