const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), cp = require("node:child_process");
const ROOT = path.resolve(__dirname, ".."), DIST = path.join(ROOT, "dist");
const PAGES = { store: "index.html", admin: "admin/index.html", designer: "designer/index.html", expenses: "expenses/index.html" };

test.before(() => { cp.execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: ROOT, stdio: "pipe" }); });

test("every template marker points at an existing source file", () => {
  for (const page of Object.keys(PAGES)) {
    const html = fs.readFileSync(path.join(ROOT, "src/pages", page, "index.html"), "utf8");
    for (const m of html.matchAll(/<!--@((?:css|js)\/[^>]+?)-->/g)) assert.ok(fs.existsSync(path.join(ROOT, "src/pages", page, m[1])), `${page}: ${m[1]} missing`);
  }
});

test("built pages reference only assets that exist, with no leftover markers or placeholders", () => {
  for (const [page, rel] of Object.entries(PAGES)) {
    const html = fs.readFileSync(path.join(DIST, rel), "utf8");
    assert.ok(!/<!--@/.test(html), page + ": marker left"); assert.ok(!html.includes("%%"), page + ": placeholder left");
    assert.ok(!/<style\b/.test(html), page + ": inline <style> left");
    const refs = [...html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)].map(m => m[1]);
    assert.ok(refs.some(r => r.endsWith(".css")) && refs.some(r => r.endsWith(".js")), page + ": missing css/js link");
    refs.forEach(r => assert.ok(fs.existsSync(path.join(DIST, r)), page + ": " + r + " missing"));
  }
});

test("built JS carries the Firebase key from config, not the placeholder", () => {
  const all = fs.readdirSync(path.join(DIST, "assets")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(DIST, "assets", f), "utf8")).join("\n");
  assert.ok(!all.includes("%%FIREBASE_API_KEY%%")); assert.match(all, /apiKey:"AIza/);
});

test("no server secrets leak into the browser bundle", () => {
  const all = fs.readdirSync(DIST, { recursive: true }).filter(f => /\.(js|html|css)$/.test(f)).map(f => fs.readFileSync(path.join(DIST, f), "utf8")).join("\n");
  for (const name of ["GEMINI_API_KEY", "UPSTASH_REDIS_REST_TOKEN", "WABOT_API_KEY", "CRON_SECRET"]) assert.ok(!all.includes(name), name + " found in client output");
});

test("service worker is stamped with a build version and precache list", () => {
  const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
  assert.ok(!sw.includes("__BUILD__") && !sw.includes("__PRECACHE__")); assert.match(sw, /pashvena-[0-9a-f]{10}/);
});

test("vercel.json is valid and serves hashed assets as immutable", () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
  assert.equal(v.outputDirectory, "dist");
  const h = v.headers.find(x => x.source === "/assets/(.*)"); assert.match(JSON.stringify(h), /immutable/);
});
