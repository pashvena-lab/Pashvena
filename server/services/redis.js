// Minimal Upstash Redis REST client. Returns null (never throws on config) when Redis isn't connected.
const { env } = require("../config/env");

async function redis(cmd) {
  if (!env.redisUrl || !env.redisToken) return null;
  const r = await fetch(env.redisUrl, { method: "POST", headers: { Authorization: "Bearer " + env.redisToken, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({})); return j.result;
}
const enabled = () => !!(env.redisUrl && env.redisToken);

module.exports = { redis, enabled };
