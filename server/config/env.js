// Single place that reads and validates environment variables. Secrets live in .env (local) or Vercel settings (production), never in code.
const str = (v, d = "") => (v === undefined || v === null || v === "" ? d : String(v).trim());
const list = (v, d) => str(v, d).split(",").map(s => s.trim()).filter(Boolean);
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && v !== "" && v != null ? n : d; };

function load(src = process.env) {
  return Object.freeze({
    // Upstash Redis (parcel history, rate limits). Optional: features degrade gracefully without it.
    redisUrl: str(src.KV_REST_API_URL || src.UPSTASH_REDIS_REST_URL),
    redisToken: str(src.KV_REST_API_TOKEN || src.UPSTASH_REDIS_REST_TOKEN),
    // Gemini virtual try-on
    geminiKey: str(src.GEMINI_API_KEY),
    geminiModels: list(src.GEMINI_IMAGE_MODEL, "gemini-3.1-flash-lite-image,gemini-3.1-flash-image-preview,gemini-2.5-flash-image"),
    tryonDailyLimit: num(src.TRYON_DAILY_LIMIT, 5),
    tryonBilling: str(src.TRYON_BILLING) === "on",
    // Firebase web key: public by design, used only to verify a customer's login token
    firebaseWebKey: str(src.FIREBASE_WEB_KEY, "AIzaSyCmOu04X7U9ZzAaJDPbxymE45N6TQM-b2w"),
    // CORS / origin allow-list
    allowedOrigins: list(src.ALLOWED_ORIGINS, "https://pashvena.com,https://www.pashvena.com"),
    // Admin WhatsApp alerts via CallMeBot (kept server-side so the key is never sent to browsers)
    wabotKey: str(src.WABOT_API_KEY),
    wabotPhone: str(src.WABOT_PHONE),
    // Optional shared secret so only your GitHub schedule can trigger the hourly parcel check
    cronSecret: str(src.CRON_SECRET),
  });
}

module.exports = { load, env: load() };
