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
