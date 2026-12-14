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
import { discovery, validPick, findRetail } from "./discovery.ts";
test("public product links are distinct and carry no price or stock claims", () => {
  assert.equal(discovery.length, 28);
  assert.equal(new Set(discovery.map((x) => x.url)).size, 28);
  assert.ok(discovery.every((x) => !("price" in x) && !("sizes" in x)));
  assert.equal(findRetail(seed, "", "").length, 32);
  assert.equal(
    validPick({
      ...discovery[0],
      url: "https://jaipurcloth.com.example/product/dress/",
    }),
    false,
  );
});
test("search covers all pages and works independently of historical data", () => {
  assert.equal(findRetail([], "blush lace dresses", "House of S").length, 1);
  assert.equal(findRetail([], "kurta", "House of S").length, 0);
  assert.equal(findRetail([], "navy", "Jaipur Cloth").length, 2);
  assert.equal(findRetail([], "kurtas", "Barara Ethnic").length, 6);
  assert.equal(findRetail(seed, "443082858_black", "").length, 1);
});
