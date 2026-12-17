# Security review — findings and recommended fixes

Items marked **needs you** change live behaviour or need a Firebase / Vercel console action, so they are written up here rather than applied silently.

## Fixed in code
| Issue | Fix |
|---|---|
| Server secrets read ad-hoc from `process.env` in several files | One validated module: `server/config/env.js`; documented in `.env.example` |
| Try-on daily limit stored in per-instance memory (reset on every cold start / bypassable across instances) | Redis-backed limiter (`server/lib/ratelimit.js`), memory fallback only if Redis is not connected |
| `/api/track-cron` trusted the `Host` header when calling back into the site | Callback host restricted to the allowed origins / Vercel previews |
| `/api/track-cron` publicly triggerable | Optional `CRON_SECRET` bearer check (GitHub workflow already sends it) |
| No consistent method/origin checks or error shape on API routes | `server/lib/http.js` `route()` wrapper |
| Outbound fetches without timeouts | `AbortSignal.timeout` on all server fetches |

## Needs you
1. **CallMeBot WhatsApp key is public.** The key is saved in the Firestore `settings` document, which the rules allow *anyone* to read (`match /settings/{id} { allow read: if true; }`), and the storefront then calls CallMeBot from every visitor's browser. Anyone can read the key and send WhatsApp messages as you / use your quota.
   - New route `/api/notify` sends the alert server-side. The browser tries it first and falls back to the old behaviour only if the server answers 503 (not configured).
   - **To finish:** set `WABOT_API_KEY` and `WABOT_PHONE` in Vercel, redeploy, then delete the `wabotKey` field from the `settings` document (Firebase console). Rotate the CallMeBot key since it has been public.
2. **Orders can be created with any content.** `orders` / `track` creation rules only check the `uid`. Recommended: validate the shape and cap sizes, like `okVisit()` already does for visits, e.g. required keys, `total is number`, `items.size() <= 50`, `status == "Pending"`. Test in the Firestore emulator against a real order document before deploying — a rule that is too strict will block checkout.
3. **Totals are computed in the browser.** Because the order total is client-supplied, a tampered request can underpay. Longer-term fix: price the order in a server route from the `products` collection (the pattern in `api/tryon.js` — verify ID token, then act — can be reused).
4. **`users/{uid}` is writable by the user for any field.** If any field there grants privilege (role, discount, points), restrict with `request.resource.data.diff(resource.data).affectedKeys().hasOnly([...])`.
5. **Admin identity is a hard-coded email** in `firestore.rules` and client code. Prefer a custom claim (`request.auth.token.admin == true`) set once with the Admin SDK.
6. **Expenses book "password"** is a SHA-1 hash hard-coded in the rules (`expKey`). SHA-1 of a short password is crackable offline by anyone who reads the rules file. Prefer real sign-in for the team (they are already `staff` / admin users).
7. **Firebase web API key**: public by design, but restrict it in Google Cloud Console → Credentials to `pashvena.com/*` and the Firebase APIs only. It now lives in one place (`FIREBASE_API_KEY` / `FIREBASE_WEB_KEY`).
8. **Razorpay**: the storefront opens Razorpay Checkout but no server verifies the payment signature. If card payment is live, add a `/api/razorpay-verify` route (HMAC with the key *secret* held in env) before marking an order paid.
9. **No Content-Security-Policy for scripts.** The pages use ~1,100 inline `onclick` handlers, which a strict CSP would block. Converting them to delegated listeners is the prerequisite (see README → Roadmap).
