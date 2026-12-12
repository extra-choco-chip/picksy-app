export const stores = [
  "Myntra",
  "AJIO",
  "Nykaa Fashion",
  "Amazon India",
  "Flipkart",
  "Savana",
  "NEWME",
  "Littlebox",
  "Zara",
  "H&M",
  "Levi’s",
];
export const urls = [
  "www.myntra.com",
  "www.ajio.com",
  "www.nykaafashion.com",
  "www.amazon.in",
  "www.flipkart.com",
  "www.savana.com",
  "newme.asia",
  "littleboxindia.com",
  "www.zara.com/in",
  "www2.hm.com/en_in",
  "levi.in",
];
export const sizes = ["XS", "S", "M", "L", "XL"];
export const modes = [
  "Balanced",
  "Cheapest",
  "Best quality",
  "Best reviewed",
  "Closest match",
  "Custom",
];
export const factors = [
  "Value",
  "Reviews",
  "Quality",
  "Style match",
  "Delivery & returns",
];
export const initial = [30, 25, 20, 15, 10];
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const rows: [
  string,
  string,
  number,
  string,
  string,
  string,
  string,
  number[],
  number,
  number,
][] = [
  [
    "Square-neck fitted top",
    "SASSAFRAS",
    899,
    "Burgundy",
    "Cotton",
    "Going out",
    "Tops",
    [0, 1, 2],
    4.6,
    86,
  ],
  [
    "High-rise wide-leg jeans",
    "Levi’s",
    2299,
    "Blue",
    "Denim",
    "College",
    "Jeans",
    [10, 0, 1],
    4.8,
    98,
  ],
  [
    "Lace-trim bow cami top",
    "Savana",
    799,
    "Ivory",
    "Cotton",
    "Coquette",
    "Tops",
    [5],
    4.4,
    78,
  ],
  [
    "Scoop-neck midi dress",
    "H&M",
    1499,
    "Black",
    "Jersey",
    "Minimalist",
    "Dresses",
    [9, 0],
    4.7,
    90,
  ],
  [
    "Wide-leg tailored trousers",
    "Tokyo Talkies",
    949,
    "Black",
    "Crepe",
    "College",
    "Trousers",
    [4, 0, 3],
    4.3,
    80,
  ],
  [
    "Oversized striped shirt",
    "Zara",
    1990,
    "Blue",
    "Cotton",
    "College",
    "Shirts",
    [8],
    4.8,
    93,
  ],
  [
    "Bias-cut midi skirt",
    "NEWME",
    1099,
    "Burgundy",
    "Satin",
    "Going out",
    "Skirts",
    [6],
    4.5,
    84,
  ],
  [
    "Embroidered short kurti",
    "Libas",
    849,
    "Ivory",
    "Cotton",
    "College",
    "Kurtis",
    [1, 3, 0],
    4.7,
    92,
  ],
  [
    "Square-neck fitted top",
    "Littlebox",
    699,
    "Black",
    "Jersey",
    "Minimalist",
    "Tops",
    [7],
    4.2,
    77,
  ],
  [
    "Floral sundress",
    "Savana",
    1399,
    "Pink",
    "Viscose",
    "Coquette",
    "Dresses",
    [5],
    4.4,
    81,
  ],
  [
    "Straight-leg jeans",
    "Levi’s",
    2699,
    "Blue",
    "Denim",
    "Minimalist",
    "Jeans",
    [0, 10, 3],
    4.9,
    99,
  ],
  [
    "Relaxed linen trousers",
    "H&M",
    1899,
    "Ivory",
    "Linen",
    "Minimalist",
    "Trousers",
    [9, 0],
    4.6,
    95,
  ],
  [
    "Bow-detail fitted top",
    "NEWME",
    749,
    "Pink",
    "Jersey",
    "Coquette",
    "Tops",
    [6],
    4.5,
    82,
  ],
  [
    "Relaxed linen shirt",
    "MANGO",
    2199,
    "White",
    "Linen",
    "Minimalist",
    "Shirts",
    [2, 0],
    4.8,
    96,
  ],
  [
    "High-rise mini skirt",
    "Littlebox",
    899,
    "Black",
    "Crepe",
    "Going out",
    "Skirts",
    [7],
    4.3,
    79,
  ],
  [
    "Printed everyday kurti",
    "Libas",
    649,
    "Pink",
    "Cotton",
    "College",
    "Kurtis",
    [3, 4, 0],
    4.5,
    89,
  ],
];
export const products = rows.map(
  (
    [
      name,
      brand,
      price,
      colour,
      material,
      style,
      category,
      ids,
      rating,
      quality,
    ],
    id,
  ) => ({
    id,
    name,
    brand,
    price,
    colour,
    material,
    style,
    category,
    rating,
    quality,
    offers: ids.map((i, k) => ({
      store: stores[i],
      seller: brand + " Official",
      url: "https://" + urls[i],
      cost: price + k * 150,
      days: 2 + ((id + k) % 5),
      returns: k === 1 ? 14 : 7,
      sizes: sizes.filter((_, j) => j !== 4 && j !== (id + k) % 4),
    })),
  }),
);
export type Item = (typeof products)[number];
export type Filters = Record<string, string>;
export const fields = [
  "category",
  "colour",
  "brand",
  "style",
  "material",
] as const;
export function queryLimit(query: string) {
  return +(
    query
      .replaceAll(",", "")
      .match(/(?:under|below|upto|up to|₹)\s*₹?\s*(\d+)/i)?.[1] || Infinity
  );
}
export function search(query: string, f: Filters, mode: string, w: number[]) {
  const q = query
    .toLowerCase()
    .replaceAll(",", "")
    .replace(/[-]/g, " ")
    .replace(/\bdress\b/g, "dresses")
    .replace(/\bpants?\b/g, "trousers")
    .replace(/\bcream\b/g, "ivory");
  const max = Math.min(+f.budget || Infinity, queryLimit(q));
  const words = q
    .split(/\s+/)
    .filter((x) =>
      [
        "square",
        "neck",
        "fitted",
        "wide",
        "leg",
        "bow",
        "striped",
        "mini",
        "floral",
        "midi",
        "oversized",
        "lace",
        "straight",
        "linen",
        "embroidered",
      ].includes(x),
    );
  const needs = fields.map(
    (key) =>
      [
        key,
        products.find((p) =>
          q.includes(p[key].toLowerCase().replace(/es$|s$/, "")),
        )?.[key],
      ] as const,
  );
  return products
    .flatMap((p) => {
      if (
        fields.some((key) => f[key] && p[key] !== f[key]) ||
        p.rating < +f.rating ||
        needs.some(([key, v]) => v && p[key] !== v)
      )
        return [];
      const offer = p.offers.find(
        (o) =>
          o.cost <= max &&
          (!f.size || o.sizes.includes(f.size)) &&
          (!f.retailer || o.store === f.retailer),
      );
      if (!offer) return [];
      const match = words.length
        ? (100 *
            words.filter((x) => (p.name + p.material).toLowerCase().includes(x))
              .length) /
          words.length
        : 100;
      const scores = [
        100 - offer.cost / 35,
        p.rating * 20,
        p.quality,
        match,
        95 - offer.days * 8 + offer.returns,
      ];
      const weighted = (
        mode === "Custom" && w.some(Boolean) ? w : initial
      ).reduce((a, b, i) => a + b * scores[i], 0);
      return [
        {
          p,
          offer,
          match,
          score: [weighted, -offer.cost, p.quality, p.rating, match, weighted][
            modes.indexOf(mode)
          ],
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}

// The mock time series records the lowest price across all sizes.
export function bestOffer(p: Item, size: string) {
  return p.offers
    .filter((o) => !size || o.sizes.includes(size))
    .sort((a, b) => a.cost - b.cost)[0] as Item["offers"][number] | undefined;
}
export function guidance(p: Item, size: string, days: number) {
  const values = [200, 100, 250, -50, 150, 200, 50, 150, 50, 100, 0, 0]
    .slice(-days / 7.5)
    .map((v) => p.price + (p.id % 3 === 1 ? -v : v));
  const avg = Math.round(values.reduce((a, b) => a + b) / values.length);
  const current = bestOffer(p, size)?.cost;
  return {
    values,
    avg,
    low: Math.min(...values),
    current,
    difference: current === undefined ? null : current - avg,
  };
}

// Keep saved search identity independent of filter selection order.
export function cleanFilters(filters: Filters): Filters {
  return Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => Boolean(value))
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function productById(id: number, catalogue: Item[] = products) {
  return catalogue.find((item) => item.id === id);
}
