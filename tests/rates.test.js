const test = require("node:test"), assert = require("node:assert");
const { invert, WANT } = require("../server/services/rates");

test("invert converts 'units per ₹' into '₹ per unit' and skips missing currencies", () => {
  const out = invert({ USD: 0.0125, EUR: 0.01 });
  assert.equal(out.USD, 80); assert.equal(out.EUR, 100); assert.equal(out.GBP, undefined);
});
test("20 currencies are supported", () => assert.equal(WANT.length, 20));
