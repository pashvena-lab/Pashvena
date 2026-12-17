// GET  /api/tryon — is try-on switched on? · POST /api/tryon — customer photo + product photo -> picture of them wearing it.
const { route, json } = require("../server/lib/http");
const { env } = require("../server/config/env");
const { uidFromIdToken } = require("../server/services/firebaseAuth");
const { parseDataURL, garmentFrom } = require("../server/services/images");
const { tryOn } = require("../server/services/gemini");
const limiter = require("../server/lib/ratelimit");

module.exports = route({
  GET: (req, res) => json(res, 200, { ready: !!env.geminiKey, billing: env.tryonBilling, limit: env.tryonDailyLimit }),
  POST: async (req, res) => {
    if (!env.geminiKey) return json(res, 503, { error: "Try-on is not switched on yet." });
    const { idToken, person, garment, product } = req.body || {};
    const uid = await uidFromIdToken(idToken);                                   // 1. only logged-in customers
    if (!uid) return json(res, 401, { error: "Please log in to try it on." });
    const key = "tryon:" + uid + ":" + new Date().toISOString().slice(0, 10);    // 2. daily limit per customer
    const used = await limiter.peek(key);
    if (used >= env.tryonDailyLimit) return json(res, 429, { error: `You've used your ${env.tryonDailyLimit} try-ons for today. Please come back tomorrow.` });
    const p = parseDataURL(person);                                              // 3. pictures
    if (!p || p.data.length > 4e6) return json(res, 400, { error: "Please upload a clear photo (JPG or PNG)." });
    const g = await garmentFrom(garment).catch(() => null);
    if (!g) return json(res, 400, { error: "This product's photo can't be used for try-on." });
    const out = await tryOn({ person: p, garment: g, name: String(product || "this outfit").slice(0, 120) }); // 4. ask Gemini
    if (out.error !== undefined && !out.image) {
      console.error("tryon failed", out.error);
      return json(res, 502, { error: "We couldn't create the picture this time. Please try a different photo (standing, good light, plain background).", detail: String(out.error).slice(0, 200) });
    }
    await limiter.hit(key, Infinity, 86400);                                     // only a successful picture uses an allowance
    json(res, 200, { image: out.image, left: env.tryonDailyLimit - used - 1, model: out.model });
  },
});
