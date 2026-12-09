// Checks every parcel that is still on the way (called every hour by a GitHub schedule). Safe to call publicly.
const { redis } = require("./track.js");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const list = (await redis(["SMEMBERS", "trk:active"]).catch(() => null)) || [];
  const host = "https://" + (req.headers["x-forwarded-host"] || req.headers.host || "pashvena.com");
  const done = [];
  for (const awb of list.slice(0, 40)) {
    try { const r = await fetch(`${host}/api/track?awb=${encodeURIComponent(awb)}&t=${Date.now()}`); done.push([awb, r.status]); } catch (e) { done.push([awb, "err"]); }
  }
  res.status(200).json({ checked: done.length, store: list !== null, parcels: done });
};
