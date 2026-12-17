# Pashvena

Storefront, admin, designer portal and expenses book for Pashvena by Mehvish — static pages on Vercel, Firebase (Auth, Firestore, Storage) for data, and a few serverless routes.

## Layout
```
src/pages/<page>/index.html   page template (markers show where each original inline block sat)
src/pages/<page>/css/NN-*.css styles, in cascade order
src/pages/<page>/js/NN-*.js   scripts, in execution order (plain scripts sharing one global scope — see below)
src/sw.js                     service worker (versioned at build time)
public/                       icons, manifest, robots, sitemap, banner images, qr.js
server/                       backend: config/env.js · lib/{http,ratelimit} · services/{tracking,gemini,rates,redis,…}
api/                          thin Vercel routes (one file per URL)
scripts/                      build.mjs · images.mjs · preview.mjs
tests/                        node:test suite (backend + build integrity)
firestore.rules               Firestore security rules (deploy from the Firebase console)
docs/security-review.md       findings + recommended fixes
```
Pages: `/` store · `/admin/` · `/designer/` (also `/collection`) · `/expenses/`.

## Run
```bash
npm install
cp .env.example .env     # fill in secrets for local API work
npm run build            # src/ → dist/
npm run preview          # static preview of dist/ on :4173 (use `vercel dev` to include /api)
npm test                 # unit tests + builds and inspects dist/
npm run lint
```
Deploy: push to the connected branch; Vercel runs `npm ci && npm run build` and serves `dist/` plus `api/`.

## Configuration
All secrets are environment variables (see `.env.example`), read in one place — `server/config/env.js`. Browser-side values (Firebase web key) are injected at build time; nothing secret ever goes into `src/`.

## Performance model
- HTML is ~17 KB; CSS and JS are separate **content-hashed files** served `immutable` for a year, so repeat visits download almost nothing.
- Service worker: app shell + hashed assets cached; pages are network-first with a 3 s fallback to the saved copy; `/api` is never cached. Cache name = build hash, so each deploy cleans up after itself.
- Images: banners are WebP (`npm run images` converts anything added to `public/img`); the first banner loads eagerly, the rest lazily.
- `/api/rates` is memoised for 6 h per instance; try-on and notify limits live in Redis.

## Why plain scripts, not ES modules?
The original pages are ~56 scripts that share one global scope and call each other from inline `onclick`s. Wrapping them as modules would silently break those references. The build therefore keeps them as ordered classic scripts (merging only where it cannot change behaviour — a script that declares functions always starts a new file, because hoisting would change what `typeof fn === "function"` checks see).

## Roadmap (separate, riskier steps)
1. Replace inline `onclick` with delegated `data-action` handlers → enables a strict CSP.
2. Move shared code (Firebase config/helpers, `esc`, currency, notify) out of `01-core.js` into `src/shared/` ES modules, one page at a time with screenshot comparison.
3. Cloudinary `f_auto,q_auto,w_…` URLs and `srcset` for product photos (needs real product data to verify).
4. Self-host the two Google Fonts (removes a third-party hop).
