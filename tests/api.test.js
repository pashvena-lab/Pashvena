const test = require("node:test"), assert = require("node:assert");
const { mockReq, mockRes } = require("./helpers");

function freshEnv(vars) { // reload modules with a given environment
  for (const k of Object.keys(require.cache)) if (/[\\/](server|api)[\\/]/.test(k)) delete require.cache[k];
  for (const k of ["GEMINI_API_KEY", "WABOT_API_KEY", "WABOT_PHONE", "UPSTASH_REDIS_REST_URL", "KV_REST_API_URL", "CRON_SECRET"]) delete process.env[k];
  Object.assign(process.env, vars);
}

test("route(): 405 for wrong method, 500 JSON on throw, 403 for foreign origin on POST", async () => {
  freshEnv({}); const { route } = require("../server/lib/http");
  const h = route({ GET: () => { throw new Error("boom"); }, POST: (q, r) => r.json({ ok: 1 }) });
  let r = mockRes(); await h(mockReq({ method: "DELETE" }), r); assert.equal(r.code, 405); assert.match(r.headers.Allow, /GET/);
  r = mockRes(); const log = console.error; console.error = () => {}; await h(mockReq({ method: "GET" }), r); console.error = log; assert.equal(r.code, 500);
  r = mockRes(); await h(mockReq({ method: "POST", headers: { origin: "https://evil.example" } }), r); assert.equal(r.code, 403);
  r = mockRes(); await h(mockReq({ method: "POST", headers: { origin: "https://pashvena.com" } }), r); assert.equal(r.code, 200);
});

test("/api/tryon GET reports readiness; POST without login is 401; without key is 503", async () => {
  freshEnv({}); let h = require("../api/tryon");
  let r = mockRes(); await h(mockReq(), r); assert.equal(r.body.ready, false); assert.equal(r.body.limit, 5);
  r = mockRes(); await h(mockReq({ method: "POST", body: {} }), r); assert.equal(r.code, 503);
  freshEnv({ GEMINI_API_KEY: "x" }); h = require("../api/tryon");
  const real = global.fetch; global.fetch = async () => ({ json: async () => ({}) }); // identity lookup returns no user
  r = mockRes(); await h(mockReq({ method: "POST", body: { idToken: "bad" } }), r); global.fetch = real;
  assert.equal(r.code, 401);
});

test("/api/notify: 503 when not configured, 400 on empty text, sends through CallMeBot when configured", async () => {
  freshEnv({}); let h = require("../api/notify");
  let r = mockRes(); await h(mockReq({ method: "POST", body: { text: "hi" } }), r); assert.equal(r.code, 503); assert.equal(r.body.configured, false);
  freshEnv({ WABOT_API_KEY: "k", WABOT_PHONE: "+353 89 9492810" }); h = require("../api/notify");
  r = mockRes(); await h(mockReq({ method: "POST", body: { text: " " } }), r); assert.equal(r.code, 400);
  let called = ""; const real = global.fetch; global.fetch = async u => { called = String(u); return { ok: true }; };
  r = mockRes(); await h(mockReq({ method: "POST", body: { text: "New order" } }), r); global.fetch = real;
  assert.equal(r.code, 200); assert.match(called, /api\.callmebot\.com/); assert.match(called, /phone=%2B353899492810/); assert.match(called, /apikey=k/);
});

test("/api/track rejects a bad tracking number with 400", async () => {
  freshEnv({}); const h = require("../api/track");
  const r = mockRes(); await h(mockReq({ query: { awb: "12" } }), r); assert.equal(r.code, 400);
});

test("/api/track-cron requires the secret when CRON_SECRET is set", async () => {
  freshEnv({ CRON_SECRET: "s3" }); const h = require("../api/track-cron");
  let r = mockRes(); await h(mockReq(), r); assert.equal(r.code, 401);
  r = mockRes(); await h(mockReq({ headers: { authorization: "Bearer s3" } }), r); assert.equal(r.code, 200);
});
