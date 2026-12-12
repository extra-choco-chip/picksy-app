import { validateHistory, type Timeline } from "./monitoring.ts";
import type { Item } from "./data";

type Listing = Item["offers"][number] & { id: string; observedAt: string };
type Product = Omit<Item, "offers"> & { offers: Listing[] };

export async function loadSnapshot(
  expected: Item[],
  url = "/api/v1/catalogue",
) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Catalogue request failed");
  const body = await response.json();
  if (
    body.currency !== "INR" ||
    body.source !== "mock" ||
    !Array.isArray(body.products) ||
    body.products.length > expected.length
  )
    throw new Error("Unexpected catalogue");
  // Sold-out garments can be missing. Only known IDs have local imagery.
  const known = new Set(expected.map((item) => item.id));
  const items: Product[] = [...body.products].sort((a, b) => a.id - b.id);
  const ids = new Set<string>();
  for (const p of items) {
    if (
      !known.delete(p.id) ||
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
  const history: Timeline | undefined = body.history;
  if (history) validateHistory(history);
  return { items, history };
}

export async function loadCatalogue(
  expected: Item[],
  url?: string,
): Promise<Product[]> {
  return (await loadSnapshot(expected, url)).items;
}
