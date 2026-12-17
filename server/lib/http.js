// Shared HTTP helpers for every serverless route: consistent JSON, CORS/origin check, method guard, error boundary.
const { env } = require("../config/env");

const json = (res, code, body, cache = "no-store") => { res.status(code).setHeader("Cache-Control", cache); res.json(body); };
const clientIp = req => String((req.headers["x-forwarded-for"] || "").split(",")[0] || req.socket?.remoteAddress || "unknown").trim();

// Browser calls must come from our own site (or a Vercel preview). Server-to-server calls (no Origin) pass.
function originOk(req) {
  const origin = req.headers.origin || ""; if (!origin) return true;
  if (env.allowedOrigins.includes(origin)) return true;
  try { return /\.vercel\.app$/.test(new URL(origin).hostname); } catch { return false; }
}

// route({GET: fn, POST: fn}) -> handler with 405 for other methods, origin check on writes, and a catch-all 500.
function route(methods, opts = {}) {
  return async function handler(req, res) {
    try {
      const fn = methods[req.method];
      if (!fn) { res.setHeader("Allow", Object.keys(methods).join(", ")); return json(res, 405, { error: "Method not allowed" }); }
      if (req.method !== "GET" && opts.checkOrigin !== false && !originOk(req)) return json(res, 403, { error: "Not allowed" });
      return await fn(req, res);
    } catch (e) { console.error(`[${req.url}]`, e && e.message || e); return json(res, 500, { error: "Something went wrong. Please try again." }); }
  };
}

module.exports = { json, clientIp, originOk, route };
