import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { parseRetail } from "./retail.ts";
const seed = JSON.parse(
  readFileSync(new URL("../backend/retail/reviewed.json", import.meta.url)),
);
const [row] = seed;
test("reviewed listings have direct links and unknown stock", () => {
  const items = parseRetail(seed);
  assert.equal(items.length, 4);
  assert.equal(new Set(items.map((x) => x.store)).size, 2);
  assert.ok(items.every((x) => x.sizes === null));
});
test("reject conflicting identities, bad links, impossible dates and invented availability", () => {
  assert.throws(() => parseRetail([row, row]));
  for (const patch of [
    { price: -1 },
    { url: "https://www2.hm.com.evil.example/" },
    { sku: "1234567890" },
    { reviewed: "2026-02-30" },
    { sizes: ["XS"] },
  ]) {
    assert.throws(() => parseRetail([{ ...row, ...patch }]));
  }
});
test("explicit feed distinguishes unknown stock and sold out", () => {
  for (const sizes of [null, [], ["S", "M"]]) {
    const [item] = parseRetail([
      { ...row, source: "feed", sizes, extra: "private" },
    ]);
    assert.deepEqual(item.sizes, sizes);
    assert.equal(item.extra, undefined);
  }
});
test("an unregistered merchant cannot inject a product link", () => {
  assert.throws(() =>
    parseRetail([
      {
        ...row,
        store: "Unknown",
        source: "feed",
        sku: "top",
        url: "https://shop.example/products/top",
      },
    ]),
  );
});
