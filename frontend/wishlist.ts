export type Wish = {
  url: string;
  title: string;
  price: string;
  size: string;
  notes: string;
};
export const blankWish: Wish = {
  url: "",
  title: "",
  price: "",
  size: "",
  notes: "",
};
export function cleanWish(w: Wish): Wish {
  const link = new URL(w.url.trim());
  if (
    link.protocol !== "https:" ||
    !link.hostname.includes(".") ||
    link.username ||
    link.password ||
    link.href.length > 4096
  )
    throw Error("Use a public HTTPS product link.");
  for (const key of [...link.searchParams.keys()])
    if (/^(utm_.+|fbclid|gclid)$/i.test(key)) link.searchParams.delete(key);
  const price = w.price.trim();
  if (price && (!/^\d{1,9}(\.\d{1,2})?$/.test(price) || Number(price) <= 0))
    throw Error("Enter a positive price with up to two decimal places.");
  return {
    url: link.href,
    title: w.title.trim().slice(0, 120),
    size: w.size.trim().slice(0, 32),
    notes: w.notes.trim().slice(0, 500),
    price,
  };
}
export function restoreWishes(value: unknown): Wish[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((w) => {
    try {
      return [cleanWish(w)];
    } catch {
      return [];
    }
  });
}
export function saveWish(items: Wish[], draft: Wish, original: string) {
  const item = cleanWish(draft);
  if (items.some((w) => w.url === item.url && w.url !== original))
    throw Error("That link is already saved. Edit the existing item instead.");
  return original
    ? items.map((w) => (w.url === original ? item : w))
    : [item, ...items];
}
export function comparePrices(items: Wish[]) {
  return [...items].sort(
    (a, b) =>
      (a.price ? Number(a.price) : Infinity) -
      (b.price ? Number(b.price) : Infinity),
  );
}
