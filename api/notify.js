// POST /api/notify {text} — sends the shop owner a WhatsApp alert (CallMeBot). The key stays in env vars, never in the browser.
const { route, json, clientIp } = require("../server/lib/http");
const { env } = require("../server/config/env");
const { hit } = require("../server/lib/ratelimit");

module.exports = route({
  POST: async (req, res) => {
    if (!env.wabotKey || !env.wabotPhone) return json(res, 503, { error: "Alerts are not configured on the server.", configured: false });
    const text = String((req.body && req.body.text) || "").slice(0, 800).trim();
    if (!text) return json(res, 400, { error: "Missing text." });
    const rl = await hit("notify:" + clientIp(req), 20, 3600);                   // stop anyone spamming the owner's phone
    if (!rl.ok) return json(res, 429, { error: "Too many requests." });
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent("+" + env.wabotPhone.replace(/\D/g, ""))}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(env.wabotKey)}`;
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) }).catch(() => null);
    json(res, r && r.ok ? 200 : 502, { ok: !!(r && r.ok) });
  },
});
