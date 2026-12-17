// Fixed-window rate limiter. Uses Redis when connected (survives cold starts, shared across instances); otherwise per-instance memory.
const { redis, enabled } = require("../services/redis");
const mem = new Map();

// returns { ok, count } — ok=false once `limit` hits in `windowSec` for this key.
async function hit(key, limit, windowSec) {
  if (enabled()) {
    try {
      const k = "rl:" + key, n = await redis(["INCR", k]);
      if (n === 1) await redis(["EXPIRE", k, windowSec]);
      if (typeof n === "number") return { ok: n <= limit, count: n };
    } catch {}
  }
  const now = Date.now(), e = mem.get(key);
  if (!e || e.reset < now) { mem.set(key, { count: 1, reset: now + windowSec * 1000 }); if (mem.size > 5000) mem.clear(); return { ok: true, count: 1 }; }
  e.count++; return { ok: e.count <= limit, count: e.count };
}
// read-only peek (so a failed try-on doesn't use up the customer's daily allowance)
async function peek(key) {
  if (enabled()) { try { const n = await redis(["GET", "rl:" + key]); return Number(n) || 0; } catch {} }
  const e = mem.get(key); return e && e.reset > Date.now() ? e.count : 0;
}
module.exports = { hit, peek };
