import merchants from "./merchants.json" with { type: "json" };
export type Listing = {
  store: string;
  sku: string;
  name: string;
  price: number;
  url: string;
  reviewed: string;
  source: "indexed" | "feed";
  sizes: string[] | null;
};
export function parseRetail(input: unknown): Listing[] {
  if (!Array.isArray(input) || !input.length)
    throw Error("Empty retailer snapshot");
  const seen = new Set<string>();
  return input.map((row) => {
    const { store, sku, name, price, url, reviewed, source, sizes } = row;
    const key = store + "/" + sku;
    const host = Object.hasOwn(merchants, store)
      ? (merchants as Record<string, string>)[store]
      : undefined;
    const merchantURL =
      source === "feed" &&
      !!host &&
      /^[a-z0-9-]+$/.test(sku) &&
      url === "https://" + host + "/products/" + sku;
    const validURL =
      merchantURL ||
      (typeof url === "string" &&
        (store === "H&M India"
          ? /^\d{10}$/.test(sku) &&
            url === "https://www2.hm.com/en_in/productpage." + sku + ".html"
          : store === "AJIO" &&
            /^https:\/\/www\.ajio\.com\/[a-z0-9-]+\/p\/\d+_[a-z0-9]+$/.test(
              url,
            ) &&
            url.split("/").at(-1) === sku));
    if (
      !validURL ||
      typeof sku !== "string" ||
      seen.has(key) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 150 ||
      !Number.isSafeInteger(price) ||
      price < 1 ||
      typeof reviewed !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(reviewed) ||
      !Number.isFinite(Date.parse(reviewed)) ||
      new Date(reviewed).toISOString().slice(0, 10) !== reviewed ||
      !["indexed", "feed"].includes(source) ||
      (sizes !== null &&
        (source !== "feed" ||
          !Array.isArray(sizes) ||
          !sizes.every(
            (s) => typeof s === "string" && /^[A-Za-z0-9 -]{1,16}$/.test(s),
          )))
    )
      throw Error("Invalid or repeated retailer listing");
    seen.add(key);
    return { store, sku, name, price, url, reviewed, source, sizes };
  });
}
