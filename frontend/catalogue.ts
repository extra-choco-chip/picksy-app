import type { Item } from "./data";

type Listing = Item["offers"][number] & { id: string; observedAt: string };
type Product = Omit<Item, "offers"> & { offers: Listing[] };

export async function loadCatalogue(
  expected: Item[],
  url = "/api/v1/catalogue",
): Promise<Product[]> {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Catalogue request failed");
  const body = await response.json();
  if (
    body.currency !== "INR" ||
    body.source !== "mock" ||
    !Array.isArray(body.products) ||
    body.products.length !== expected.length
  )
    throw new Error("Unexpected catalogue");
  // Current saved items and local image paths rely on these fixed IDs.
  const items: Product[] = [...body.products].sort((a, b) => a.id - b.id);
  const ids = new Set<string>();
  for (const [index, p] of items.entries()) {
    if (
      p.id !== expected[index].id ||
      !Array.isArray(p.offers) ||
      !p.offers.length ||
      p.price !== p.offers[0].cost ||
      ![p.name, p.brand, p.category, p.colour, p.material, p.style].every(
        (x) => typeof x === "string" && x.length,
      ) ||
      !Number.isFinite(p.rating) ||
      !Number.isFinite(p.quality)
    )
      throw new Error("Invalid product");
    let last = 0;
    for (const o of p.offers) {
      if (
        !o.id ||
        ids.has(o.id) ||
        !o.seller ||
        !o.store ||
        !Number.isFinite(Date.parse(o.observedAt)) ||
        !Number.isInteger(o.cost) ||
        o.cost < 1 ||
        o.cost < last ||
        !Array.isArray(o.sizes) ||
        !o.sizes.length ||
        !Number.isInteger(o.days) ||
        !Number.isInteger(o.returns) ||
        new URL(o.url).protocol !== "https:"
      )
        throw new Error("Invalid offer");
      ids.add(o.id);
      last = o.cost;
    }
  }
  return items;
}
