import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blankWish,
  cleanWish,
  saveWish,
  restoreWishes,
  comparePrices,
} from "./wishlist.ts";
const w = {
  ...blankWish,
  url: "https://shop.example/item?size=M&utm_campaign=ad",
  price: "999.50",
};
test("remove tracking and keep the chosen variant", () => {
  const [item] = saveWish([], w, "");
  assert.equal(item.url, "https://shop.example/item?size=M");
  assert.throws(() => saveWish([item], w, ""));
  assert.equal(saveWish([item], { ...item, size: "M" }, item.url)[0].size, "M");
});
test("reject unsafe URLs and discard invalid local entries", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://shop.example",
    "https://user:pass@shop.example",
  ])
    assert.throws(() => cleanWish({ ...w, url }));
  assert.deepEqual(restoreWishes([null, {}, w]), [cleanWish(w)]);
});
test("manual prices sort numerically with blank prices last", () => {
  for (const price of ["-1", "0", "NaN", "1.001"])
    assert.throws(() => cleanWish({ ...w, price }));
  assert.deepEqual(
    comparePrices([{ price: "" }, { price: "1100" }, w]).map((x) => x.price),
    ["999.50", "1100", ""],
  );
});
import { suggest } from "./receipt.ts";
test("read visible price choices and sizes without guessing availability", () => {
  const result = suggest(
    "NEWME\nGreen slip dress\nMRP ₹2,499\nRs. 999.50\nSelect Size XS S M L XL",
  );
  assert.deepEqual(result, {
    uncertain: [],
    title: "Green slip dress",
    brand: "NEWME",
    prices: ["2499", "999.50"],
    sizes: ["XS", "S", "M", "L", "XL"],
  });
  assert.deepEqual(suggest("Size: SML").sizes, ["S", "M", "L"]);
  assert.deepEqual(suggest("Order 1234\n40% off").prices, []);
});
test("two items without URLs survive reload and edit independently", () => {
  const one = saveWish([], { ...blankWish, title: "A" }, "");
  const two = restoreWishes(
    JSON.parse(JSON.stringify(saveWish(one, { ...blankWish, title: "B" }, ""))),
  );
  assert.notEqual(two[0].id, two[1].id);
  assert.deepEqual(
    saveWish(two, { ...two[1], title: "C" }, two[1].id).map((w) => w.title),
    ["B", "C"],
  );
  assert.throws(() => cleanWish(blankWish));
});

test("ambiguous currency needs confirmation", () => {
  const result = suggest("¥1,299");
  assert.deepEqual(result.prices, []);
  assert.deepEqual(result.uncertain, ["1299"]);
});
