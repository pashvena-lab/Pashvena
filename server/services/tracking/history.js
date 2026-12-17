// Remembers each parcel's history in Redis so "new" updates can be flagged, and tracks which parcels are still on the way.
const { redis, enabled } = require("../redis");

const RURL = enabled();

const istDay = () => { const d = new Date(Date.now() + 5.5 * 3600e3); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; };
const sameDay = (s, [d, m, y]) => { const x = /(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(s || ""); return x && +x[1] === d && +x[2] === m && +String(x[3]).padStart(4, "20") === y; };
async function remember(awb, summary, events) {
  if (!RURL || !awb) return events;
  try {
    const key = "trk:" + awb, old = JSON.parse((await redis(["GET", key])) || "null") || { events: [] };
    const seen = {}; (old.events || []).forEach(e => { seen[e.date + "|" + e.status + "|" + e.location] = e.seen; });
    const now = new Date().toISOString(), first = !(old.events || []).length;
    const out = events.map(e => { const k = e.date + "|" + e.status + "|" + e.location; let t = seen[k];
      if (t === undefined) t = first ? null : now;
      return { ...e, seen: t || null }; });
    await redis(["SET", key, JSON.stringify({ summary, events: out, checked: now }), "EX", 60 * 60 * 24 * 90]);
    const done = /deliver/i.test((out[0] && out[0].status) || summary.status || "") && !/out for|undeliver|not deliver/i.test((out[0] && out[0].status) || "");
    await redis(done ? ["SREM", "trk:active", awb] : ["SADD", "trk:active", awb]);
    return out;
  } catch (e) { return events; }
}

module.exports = { remember, istDay, sameDay };
