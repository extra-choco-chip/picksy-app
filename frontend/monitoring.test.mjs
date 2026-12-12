import test from "node:test";
import assert from "node:assert/strict";
import {
  historyStats,
  validateHistory,
  emptyInbox,
  reconcile,
} from "./monitoring.ts";
const date = (day) => new Date(Date.UTC(2026, 0, day)).toISOString();
const timeline = (...values) => ({
  asOf: date(values.length),
  series: {
    4: values.map((n, i) => ({
      at: date(i + 1),
      prices: n ? { M: n, any: n } : {},
    })),
  },
});
const run = (
  inbox,
  values,
  alerts = { "4-M-price": "900" },
  notify = true,
  ids = [],
) =>
  reconcile(
    inbox,
    timeline(...values),
    { alerts, notify },
    { '["linen",{}]': ids },
    () => "Trousers",
  );
test("windowed prior averages and unavailable sizes", () => {
  const h = timeline(
    500,
    ...Array(34).fill(null),
    700,
    ...Array(34).fill(null),
    950,
    850,
  );
  assert.deepEqual(
    [30, 60, 90].map((d) => historyStats(h, 4, "M", d).average),
    [950, 825, 717],
  );
  assert.equal(historyStats(h, 4, "", 60).low, 700);
  assert.equal(historyStats(h, 4, "XL", 90).low, null);
  assert.equal(historyStats(timeline(900, null), 4, "M", 30).difference, null);
});
test("strict threshold, silent baseline, replay and rearming", () => {
  let a = run(emptyInbox(), [850]);
  assert.equal(a.added, 0);
  let b = run(a.inbox, [850, 900, 849, 800]);
  assert.equal(b.added, 1);
  assert.equal(run(structuredClone(b.inbox), [850, 900, 849, 800]).added, 0);
  assert.equal(run(b.inbox, [850, 900, 849, 800, 950, 840]).added, 1);
});
test("paused, edited and removed watches", () => {
  let a = run(emptyInbox(), [950]).inbox;
  assert.equal(run(a, [950, 850], undefined, false).added, 0);
  assert.equal(run(a, [950, 850], { "4-M-price": "990" }).added, 0);
  assert.deepEqual(run(a, [950, 850], {}).inbox.watches, {});
});
test("catch up restock and new search match once", () => {
  const watch = { "4-M": "M" };
  const a = run(emptyInbox(), [950], watch, true, [4]);
  const b = run(a.inbox, [950, null, 950, null], watch, true, [4, 5]);
  assert.equal(b.added, 2);
  assert.equal(
    run(b.inbox, [950, null, 950, null], watch, true, [4, 5]).added,
    0,
  );
});
test("reject invalid prices and unordered series", () => {
  assert.throws(() => validateHistory(timeline(-1)));
  const h = timeline(10, 20);
  h.series[4].reverse();
  assert.throws(() => validateHistory(h));
});
