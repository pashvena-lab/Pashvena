const test = require("node:test"), assert = require("node:assert");
const { decode, tables, summaryFrom, eventsFrom } = require("../server/services/tracking/parse");

test("decode strips tags and entities", () => assert.equal(decode("<b>A&amp;B</b>&nbsp;<br/>C"), "A&B C"));

const html = `<table><tr><th>AWB No</th><th>Origin</th><th>Destination</th><th>Status</th></tr><tr><td>12345678</td><td>Srinagar</td><td>Delhi</td><td>In Transit</td></tr></table>
<table><tr><th>Date</th><th>Time</th><th>Location</th><th>Status</th></tr>
<tr><td>01/12/2026</td><td>10:00</td><td>Srinagar</td><td>Booked</td></tr>
<tr><td>02/12/2026</td><td>09:30</td><td>Delhi</td><td>Arrived</td></tr></table>`;

test("summaryFrom reads the summary table", () => {
  const s = summaryFrom(tables(html));
  assert.equal(s.awb, "12345678"); assert.equal(s.origin, "Srinagar"); assert.equal(s.destination, "Delhi"); assert.equal(s.status, "In Transit");
});
test("eventsFrom reads the event table", () => {
  const ev = eventsFrom(tables(html));
  assert.equal(ev.length, 2); assert.deepEqual(ev[0], { date: "01/12/2026", time: "10:00", location: "Srinagar", status: "Booked" });
});
test("empty page gives no summary and no events", () => { assert.equal(summaryFrom(tables("<p>nope</p>")), null); assert.deepEqual(eventsFrom([]), []); });
