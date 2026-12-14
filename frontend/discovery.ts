import picks from "./discovery.json" with { type: "json" };
import type { Listing } from "./retail";

export const collections = {
  "Jaipur Cloth": "https://jaipurcloth.com/product-category/kurta-sets/",
  "Barara Ethnic": "https://houseofw.com/collections/ethnic-kurtas-bottom",
  "House of S":
    "https://houseofw.com/collections/western-women-dresses-jumpsuits",
};

type Pick = { store: string; name: string; url: string };
export function validPick(item: Pick) {
  if (item.store === "Jaipur Cloth")
    return /^https:\/\/jaipurcloth\.com\/product\/[a-z0-9-]+\/$/.test(item.url);
  if (item.store === "Barara Ethnic")
    return /^https:\/\/houseofw\.com\/collections\/ethnic-kurtas-bottom\/products\/[a-z0-9-]+$/.test(
      item.url,
    );
  return (
    item.store === "House of S" &&
    /^https:\/\/houseofw\.com\/collections\/western-women-(dresses-jumpsuits|tops-tees)\/products\/[a-z0-9-]+$/.test(
      item.url,
    )
  );
}
export const discovery = picks.filter(validPick);
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[- ]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) =>
      w === "dresses"
        ? "dress"
        : w === "kurtis"
          ? "kurti"
          : w.replace(/(shirt|kurta|top|suit|set)s$/, "$1"),
    );
export function findRetail(rows: Listing[], query: string, brand: string) {
  const terms = words(query);
  const all: (Pick | Listing)[] = [...rows, ...discovery];
  return all.filter((x) => {
    if (brand && x.store !== brand) return false;
    const title = words(
      [x.store, x.name, "sku" in x ? x.sku : ""].join(" "),
    ).join(" ");
    return terms.every((t) => title.includes(t));
  });
}
