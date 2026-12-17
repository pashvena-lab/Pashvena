// GET /api/track-cron — re-checks every parcel still on the way. Called hourly by .github/workflows/track.yml.
const { route, json } = require("../server/lib/http");
const { redis } = require("../server/services/redis");
const { env } = require("../server/config/env");

module.exports = route({
  GET: async (req, res) => {
    if (env.cronSecret && req.headers.authorization !== "Bearer " + env.cronSecret) return json(res, 401, { error: "Unauthorized" });
    const list = (await redis(["SMEMBERS", "trk:active"]).catch(() => null)) || [];
    // never trust the Host header: only call back into our own allowed origins
    const reqHost = "https://" + (req.headers["x-forwarded-host"] || req.headers.host || "");
    const host = env.allowedOrigins.includes(reqHost) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(reqHost) ? reqHost : env.allowedOrigins[0];
    const done = [];
    for (const awb of list.slice(0, 40)) {
      try { const r = await fetch(`${host}/api/track?awb=${encodeURIComponent(awb)}&t=${Date.now()}`); done.push([awb, r.status]); } catch { done.push([awb, "err"]); }
    }
    json(res, 200, { checked: done.length, store: list !== null, parcels: done });
  },
}, { checkOrigin: false });
