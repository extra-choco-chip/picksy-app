import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { products, queryLimit } from "../data.ts";
import {
  compareCandidate,
  resolveCandidate,
  alternatives,
} from "../matching.ts";

const top = { ...products[0], manufacturerCode: "SQ-001" };
const listing = {
  name: "Square neck fitted top",
  brand: "  sassafras ",
  category: "Tops",
  colour: "burgundy",
  material: "COTTON",
  manufacturerCode: "SQ-001",
  sku: "sku-1",
  retailer: "Other store",
};

test("a different title or retailer SKU can still identify the same garment", () => {
  const result = resolveCandidate(
    { ...listing, name: "Full sleeve tee", sku: "X" },
    [top],
  );
  assert.equal(result.kind, "exact");
  assert.equal(result.productId, 0);
  assert.equal(result.score, 100);
});
test("identical text or store SKU cannot replace manufacturer evidence", () => {
  for (const change of [
    { manufacturerCode: undefined },
    { manufacturerCode: "SQ001" },
    { manufacturerCode: "SQ-1" },
    { brand: "Different" },
    { brand: undefined },
    { manufacturerCode: "", sku: "SQ-001" },
  ]) {
    const result = compareCandidate({ ...listing, ...change }, top);
    assert.equal(result.kind, "similar");
    assert.ok(result.score < 90);
  }
});
test("conflicting or missing variant evidence requires review", () => {
  for (const change of [
    { colour: "Black" },
    { colour: "" },
    { category: "Shirts" },
    { material: "Silk" },
    { material: undefined },
  ]) {
    assert.equal(
      resolveCandidate({ ...listing, ...change }, [top]).kind,
      "review",
    );
  }
});
test("ambiguous codes never resolve to the first product", () => {
  const duplicate = { ...top, id: 98 };
  for (const choices of [
    [top, duplicate],
    [duplicate, top],
  ]) {
    const result = resolveCandidate(listing, choices);
    assert.equal(result.kind, "review");
    assert.equal(result.productId, null);
  }
});
test("shared aesthetic alone stays separate from a similar cut", () => {
  const results = alternatives(
    top,
    products.map((p) => ({ p })),
  );
  assert.equal(results[0].p.id, 8);
  assert.equal(results[0].label, "Similar style");
  assert.match(results[0].reason, /square-neck/);
  assert.equal(results.find((x) => x.p.id === 6).label, "Same aesthetic");
  assert.ok(!results.some((x) => x.p.id === 0 || x.p.id === 1));
  assert.equal(
    compareCandidate({ category: "Tops", name: "Top" }, top).kind,
    "unrelated",
  );
});
test("all catalogue pairs stay distinct without reviewed identifiers", () => {
  for (const a of products)
    for (const b of products)
      if (a.id !== b.id) assert.notEqual(compareCandidate(a, b).kind, "exact");
});
test("alternative prices respect the same natural-language ceilings", () => {
  for (const text of ["under ₹1,200", "below 1200", "up to ₹1,200"])
    assert.equal(queryLimit(text), 1200);
});
test("sample batch exercises every decision", () => {
  const rows = JSON.parse(
    execFileSync(process.execPath, [
      fileURLToPath(new URL("./review.mjs", import.meta.url)),
    ]),
  );
  assert.deepEqual(
    rows.map((x) => x.kind),
    ["exact", "similar", "aesthetic", "review", "unrelated"],
  );
});
