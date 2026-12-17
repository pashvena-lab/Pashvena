// Pashvena build: turns src/ into dist/ (hashed, minified, cache-friendly) without changing the UI.
//   node scripts/build.mjs            one-off build
//   node scripts/build.mjs --watch    rebuild on change
// Classic (non-module) scripts are kept on purpose: the pages share one global scope and use inline handlers,
// so each page's scripts are minified in order and only merged when merging cannot change behaviour.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { fileURLToPath } from "node:url"; import { transform } from "esbuild"; import * as acorn from "acorn";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), SRC = path.join(ROOT, "src"), OUT = path.join(ROOT, "dist");
const PAGES = { store: "", admin: "admin/", designer: "designer/", expenses: "expenses/" };
const hash = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 10);
const read = f => fs.readFileSync(f, "utf8");
const write = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };

// ---- config injected at build time (public client values only; secrets never go here)
function loadEnv() {
  const env = { ...process.env };
  const f = path.join(ROOT, ".env");
  if (fs.existsSync(f)) read(f).split("\n").forEach(l => { const m = /^\s*([A-Z0-9_]+)\s*=\s*([^#\n]*?)\s*(?:#.*)?$/.exec(l); if (m && env[m[1]] === undefined) env[m[1]] = m[2]; });
  return env;
}
const ENV = loadEnv();
const CLIENT = { "%%FIREBASE_API_KEY%%": ENV.VITE_FIREBASE_API_KEY || ENV.FIREBASE_API_KEY || ENV.FIREBASE_WEB_KEY || "AIzaSyCmOu04X7U9ZzAaJDPbxymE45N6TQM-b2w" };
const inject = s => Object.entries(CLIENT).reduce((a, [k, v]) => a.split(k).join(v), s);

// ---- JS grouping. Each original <script> ran on its own, so a function declared in a later script did not exist yet
// while earlier scripts ran (several scripts test `typeof fn === "function"`). Merging blocks that declare functions would
// hoist them early and change behaviour, so a block that declares any top-level function always starts a new file;
// function-free blocks (IIFEs, patches) are folded into the file before them.
function topFunctions(code) {
  try { return acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" }).body.filter(n => n.type === "FunctionDeclaration").map(n => n.id.name); }
  catch (e) { throw new Error("Syntax error in source script: " + e.message); }
}
function groupBlocks(blocks) {
  const groups = []; let cur = null;
  for (const b of blocks) {
    if (!cur || topFunctions(b.code).length || cur.size + b.code.length > 160e3) { cur = { size: 0, parts: [] }; groups.push(cur); }
    cur.size += b.code.length; cur.parts.push(b);
  }
  return groups;
}

async function buildPage(name, prefix) {
  const dir = path.join(SRC, "pages", name);
  let html = read(path.join(dir, "index.html"));
  const markers = [...html.matchAll(/<!--@((?:css|js)\/[^>]+?)-->/g)].map(m => m[1]);
  const css = markers.filter(f => f.startsWith("css/")), js = markers.filter(f => f.startsWith("js/"));

  const cssSrc = css.map(f => inject(read(path.join(dir, f)))).join("\n");
  const cssMin = (await transform(cssSrc, { loader: "css", minify: true, legalComments: "none" })).code;
  const cssFile = `assets/${name}.${hash(cssMin)}.css`; write(path.join(OUT, cssFile), cssMin);

  const jsOut = [];
  for (const g of groupBlocks(js.map(f => ({ f, code: inject(read(path.join(dir, f))) })))) {
    const code = g.parts.map(p => p.code).join("\n;\n");
    const min = (await transform(code, { minify: true, legalComments: "none", target: "es2020" })).code;
    const file = `assets/${name}.${hash(min)}.js`; write(path.join(OUT, file), min); jsOut.push(file);
  }

  // CSS goes where the first inline <style> was (head); every script is deferred in the head and runs in the original order.
  let first = true;
  html = html.replace(/<!--@css\/[^>]+?-->/g, () => first ? (first = false, `<link rel="stylesheet" href="/${cssFile}">`) : "");
  html = html.replace(/\s*<!--@js\/[^>]+?-->/g, "");
  html = html.replace("</head>", jsOut.map(f => `<script defer src="/${f}"></script>`).join("\n") + "\n</head>");
  html = inject(html);
  write(path.join(OUT, prefix, "index.html"), html);
  return { page: name, css: cssFile, js: jsOut, htmlBytes: html.length, cssBytes: cssMin.length, jsBytes: jsOut.reduce((a, f) => a + fs.statSync(path.join(OUT, f)).size, 0) };
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name), d = path.join(to, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

export async function build() {
  const t0 = Date.now();
  fs.rmSync(OUT, { recursive: true, force: true });
  copyDir(path.join(ROOT, "public"), OUT);
  const report = [];
  for (const [name, prefix] of Object.entries(PAGES)) report.push(await buildPage(name, prefix));
  // Service worker: cache name is the hash of everything built, so a deploy always refreshes cached files.
  const assets = fs.readdirSync(path.join(OUT, "assets")).sort();
  const version = hash(assets.join("|") + report.map(r => r.htmlBytes).join(","));
  const precache = JSON.stringify(report.filter(r => r.page === "store").flatMap(r => ["/" + r.css, ...r.js.map(f => "/" + f)]));
  write(path.join(OUT, "sw.js"), read(path.join(SRC, "sw.js")).replace("__BUILD__", version).replace("__PRECACHE__", precache));
  const total = report.reduce((a, r) => a + r.htmlBytes + r.cssBytes + r.jsBytes, 0);
  console.table(report.map(r => ({ page: r.page, html: r.htmlBytes, css: r.cssBytes, js: r.jsBytes, scripts: r.js.length })));
  console.log(`built ${report.length} pages (${(total / 1024).toFixed(0)} KB before gzip) in ${Date.now() - t0} ms · sw ${version}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build();
  if (process.argv.includes("--watch")) {
    let t; fs.watch(SRC, { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => build().catch(e => console.error(e.message)), 150); });
    console.log("watching src/ …");
  }
}
