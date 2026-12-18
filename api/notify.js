// Sends Uffan a Telegram message when someone does something on pashvena.com.
// Works once TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set in Vercel. Until then it quietly does nothing.
const TOKEN = process.env.TELEGRAM_BOT_TOKEN || "", CHAT = process.env.TELEGRAM_CHAT_ID || "";
const seen = new Map(); // simple per-visitor rate limit (per warm instance)
const clean = (s, n) => String(s || "").replace(/[<>&]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  // setup helper: after messaging the bot once, open /api/notify?setup=1 to see the chat id
  if (req.method === "GET") {
    if (!TOKEN) return res.status(200).json({ ready: false, step: "Add TELEGRAM_BOT_TOKEN in Vercel, redeploy, then send any message to your bot and open this link again." });
    if (req.query && req.query.setup) {
      try { const r = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates`); const j = await r.json();
        const chats = [...new Map((j.result || []).map(u => (u.message || u.channel_post || {}).chat).filter(Boolean).map(c => [c.id, { id: c.id, name: c.first_name || c.title || c.username || "" }])).values()];
        return res.status(200).json({ ready: !!CHAT, chats, step: chats.length ? "Copy your id into TELEGRAM_CHAT_ID in Vercel, then redeploy." : "Send any message to your bot first, then reload this page." });
      } catch (e) { return res.status(200).json({ ready: false, error: "Couldn't reach Telegram" }); }
    }
    return res.status(200).json({ ready: !!(TOKEN && CHAT) });
  }
  if (req.method !== "POST" || !TOKEN || !CHAT) return res.status(200).json({ ok: false });
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const sid = clean(b.sid, 40) || (req.headers["x-forwarded-for"] || "").split(",")[0];
  const now = Date.now(), list = (seen.get(sid) || []).filter(t => now - t < 10 * 60e3);
  if (list.length >= 12) return res.status(200).json({ ok: false, limited: true });
  list.push(now); seen.set(sid, list); if (seen.size > 5000) seen.clear();
  const icon = { arrive: "👀", view: "👁", cart: "🛒", like: "❤️", checkout: "💳", order: "🎉", signup: "🙋" }[b.type] || "•";
  const city = clean(b.city, 40) || clean(req.headers["x-vercel-ip-city"] ? decodeURIComponent(req.headers["x-vercel-ip-city"]) : "", 40);
  const country = clean(req.headers["x-vercel-ip-country"], 4);
  const who = clean(b.who, 30) || ("Someone" + (city ? " from " + city : country ? " from " + country : ""));
  const what = clean(b.text, 120);
  const verb = { arrive: "is on your website" + (b.src ? " (came from " + clean(b.src, 30) + ")" : ""), view: "is looking at " + what, cart: "added " + what + " to the bag", like: "liked " + what, checkout: "is at checkout" + (what ? " · " + what : ""), order: "placed an order " + what, signup: "created an account" }[b.type] || what;
  const text = `${icon} Hey Uffan, ${who} ${verb}${b.device ? " · " + clean(b.device, 12) : ""}`;
  try { await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, text, disable_web_page_preview: true }) }); } catch (e) {}
  res.status(200).json({ ok: true });
};
