const test = require("node:test"), assert = require("node:assert");
const { hit, peek } = require("../server/lib/ratelimit");

test("allows up to the limit then blocks (in-memory fallback)", async () => {
  const k = "t:" + Math.random();
  for (let i = 0; i < 3; i++) assert.equal((await hit(k, 3, 60)).ok, true);
  assert.equal((await hit(k, 3, 60)).ok, false);
  assert.equal(await peek(k), 4);
});
test("peek on an unknown key is 0", async () => assert.equal(await peek("nope:" + Math.random()), 0));
