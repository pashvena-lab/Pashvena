// GET /api/rates — live exchange rates + the visitor's country (from Vercel's edge).
const { route, json } = require("../server/lib/http");
const { getRates } = require("../server/services/rates");

module.exports = route({
  GET: async (req, res) => {
    const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase().slice(0, 2);
    const r = await getRates();
    res.setHeader("CDN-Cache-Control", "no-store"); // country differs per visitor, so never cache the response itself
    json(res, 200, { country, rates: r ? r.rates : null, src: r ? r.src : "", at: new Date(r ? r.at : Date.now()).toISOString() }, "private, no-store");
  },
});
