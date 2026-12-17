/* Pashvena app helper: installable + opens fast, even on weak signal.
   The build stamps this file with a version, so every deploy gets a fresh cache and old ones are deleted. */
const V = "pashvena-__BUILD__";
const CORE = ["/", "/favicon.svg", "/logo.svg", "/icon-192.png", "/icon-512.png", "/site.webmanifest", "/qr.js", ...__PRECACHE__];
const cached = (r) => caches.match(r, { ignoreSearch: false });
const put = (r, res) => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; };

self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;   // never touch Firebase, payments, fonts
  if (u.pathname.startsWith("/api/") || u.pathname === "/sw.js") return; // live data is never cached here

  if (r.mode === "navigate") {                                          // pages: newest first, but fall back to the saved copy after 3s
    const net = fetch(r).then(res => put(r, res));
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]).catch(() => cached(r).then(m => m || net.catch(() => cached("/")))));
    return;
  }
  if (u.pathname.startsWith("/assets/")) {                              // hashed files never change: serve from cache forever
    e.respondWith(cached(r).then(m => m || fetch(r).then(res => put(r, res))));
    return;
  }
  if (/\.(png|svg|ico|jpg|jpeg|webp|avif|webmanifest|js)$/.test(u.pathname)) // images etc: show saved copy now, refresh in background
    e.respondWith(cached(r).then(m => { const net = fetch(r).then(res => put(r, res)).catch(() => m); return m || net; }));
});
