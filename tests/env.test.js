const test = require("node:test"), assert = require("node:assert");
const { load } = require("../server/config/env");

test("env: defaults when nothing is set", () => {
  const e = load({});
  assert.equal(e.tryonDailyLimit, 5); assert.equal(e.geminiKey, ""); assert.equal(e.tryonBilling, false);
  assert.deepEqual(e.allowedOrigins, ["https://pashvena.com", "https://www.pashvena.com"]);
  assert.ok(e.geminiModels.length >= 1);
});
test("env: reads values, accepts KV_* or UPSTASH_* names, ignores junk numbers", () => {
  const e = load({ GEMINI_API_KEY: " k ", KV_REST_API_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t", TRYON_DAILY_LIMIT: "abc", TRYON_BILLING: "on", GEMINI_IMAGE_MODEL: "a, b" });
  assert.equal(e.geminiKey, "k"); assert.equal(e.redisUrl, "u"); assert.equal(e.redisToken, "t");
  assert.equal(e.tryonDailyLimit, 5); assert.equal(e.tryonBilling, true); assert.deepEqual(e.geminiModels, ["a", "b"]);
});
test("env: is frozen", () => assert.throws(() => { "use strict"; load({}).geminiKey = "x"; }, TypeError));
