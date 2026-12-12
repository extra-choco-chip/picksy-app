import test from "node:test";
import assert from "node:assert/strict";
import { festExample, recommend } from "./intent.ts";
import {
  search,
  parseQuery,
  products,
  initial,
  modes,
  queryLimit,
} from "./data.ts";

const find = (q, filters = {}, mode = "Balanced") =>
  search(q, filters, mode, initial);

test("college fest prioritises the burgundy fitted top without forcing the colour", () => {
  const hits = find(festExample);
  assert.equal(hits[0].p.id, 0);
  assert.ok(hits.some((x) => x.p.colour === "Pink"));
  assert.ok(hits.every((x) => x.offer.cost <= 1500));
  assert.deepEqual(parseQuery(festExample).requirements, ["Up to ₹1,500"]);
  assert.match(hits[0].reason, /burgundy.*fitted/);
  assert.equal(find(festExample, {}, "Closest match")[0].p.id, 0);
});
test("explicit colours and category synonyms are required", () => {
  for (const [q, id] of [
    ["dark red fitted top", 0],
    ["wine red tops", 0],
    ["black pants", 4],
    ["off-white kurta", 7],
    ["maroon skirt", 6],
    ["pink sundress", 9],
    ["cream cami top", 2],
  ]) {
    assert.equal(find(q)[0]?.p.id, id, q);
  }
  assert.deepEqual(find("green top"), []);
  assert.deepEqual(find("topping"), []);
  assert.deepEqual(find("backpack"), []);
});
test("all ranking modes respect size, store and price on a single offer", () => {
  for (const mode of modes) {
    const q = "maroon top size XS on AJIO";
    assert.deepEqual(find(q + " below ₹1k", {}, mode), []);
    const hits = find(q + " within Rs. 1,100", {}, mode);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].offer.cost, 1049);
    assert.equal(hits[0].offer.store, "AJIO");
    assert.deepEqual(find(q, { size: "M" }, mode), []);
    assert.deepEqual(find(q, { retailer: "Myntra" }, mode), []);
    assert.deepEqual(find(q, { budget: "999" }, mode), []);
  }
});
test("common INR formats, strictest ceiling and zero", () => {
  for (const x of [
    "under 1.5k",
    "below INR 1500",
    "₹1,500",
    "max Rs. 1500",
    "budget of 1500",
  ])
    assert.equal(queryLimit(x), 1500, x);
  assert.equal(queryLimit("under 2k, max ₹1,500"), 1500);
  assert.deepEqual(find("tops under ₹0"), []);
});
test("home recommendations never combine stock and affordability from separate offers", () => {
  const prefs = { size: "XS", budget: "1000", store: "AJIO", saved: [] };
  const top = recommend(products, prefs).find((r) => r.p.id === 0);
  assert.equal(top.offer.cost, 1049);
  assert.doesNotMatch(top.reason, /budget/);
  assert.match(
    recommend(products, { ...prefs, budget: "1100" }).find((r) => r.p.id === 0)
      .reason,
    /budget/,
  );
});
test("changing the saved list affects home picks without changing product identity", () => {
  const picks = recommend(products, {
    saved: [2],
    budget: "",
    store: "",
    size: "",
  });
  assert.equal(picks[0].p.id, 12);
  assert.match(picks[0].reason, /saved/);
});
