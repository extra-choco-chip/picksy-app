import { readFileSync } from "node:fs";
import { products } from "../data.ts";
import { resolveCandidate } from "../matching.ts";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const references = read(new URL("./references.json", import.meta.url));
const codes = new Map();
for (const { productId, manufacturerCode } of references) {
  if (
    codes.has(productId) ||
    !products.some((p) => p.id === productId) ||
    !manufacturerCode?.trim()
  )
    throw Error("Invalid reference entry");
  codes.set(productId, manufacturerCode);
}
const catalogue = products.map((p) => ({
  ...p,
  manufacturerCode: codes.get(p.id),
}));
const seen = new Set();
const rows = read(
  process.argv[2] ?? new URL("./listings.json", import.meta.url),
);
if (!Array.isArray(rows) || !rows.length)
  throw Error("Expected a non-empty array");
const results = rows.map((row, index) => {
  if (
    !row ||
    Object.values(row).some((v) => typeof v !== "string") ||
    !row.retailer?.trim() ||
    !row.sku?.trim()
  )
    throw Error("Invalid listing at row " + (index + 1));
  const key = JSON.stringify([
    row.retailer.trim().toLowerCase(),
    row.sku.trim(),
  ]);
  if (seen.has(key)) throw Error("Repeated retailer SKU at row " + (index + 1));
  seen.add(key);
  return {
    retailer: row.retailer,
    sku: row.sku,
    ...resolveCandidate(row, catalogue),
  };
});
console.log(JSON.stringify(results, null, 2));
