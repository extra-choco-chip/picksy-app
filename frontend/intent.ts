import type { Item } from "./data";

type Signal = { label: string; weight: number; test: (item: Item) => boolean };
export const festExample =
  "Something cute for a college fest under ₹1,500, preferably dark red and fitted";

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9&]+/g, " ")
    .trim();
}
function phrases(text: string) {
  return normalize(text)
    .replace(/\b(?:dark red|wine red|wine|maroon|burgandy)\b/g, "burgundy")
    .replace(/\b(?:cream|off white)\b/g, "ivory")
    .replace(/\b(?:navy|indigo)\b/g, "blue")
    .replace(/\b(?:palazzos?|pants?|trouser)\b/g, "trousers")
    .replace(/\b(?:kurtas?|kurti)\b/g, "kurtis")
    .replace(/\b(?:dress|sundress(?:es)?)\b/g, "dresses")
    .replace(/\bjean\b/g, "jeans")
    .replace(/\b(top|shirt|skirt)\b/g, "$1s")
    .replace(/\b(?:body hugging|slim fit|form fitting|bodycon)\b/g, "fitted")
    .replace(/\b(?:boxy|loose fit)\b/g, "oversized")
    .replace(/\bneckline\b/g, "neck")
    .replace(/\bh\s*&\s*m\b/g, "h&m");
}
function has(text: string, value: string) {
  return (" " + text + " ").includes(" " + value + " ");
}
export function queryLimit(query: string) {
  const amounts = [
    ...query
      .replaceAll(",", "")
      .matchAll(
        /(?:\b(?:under|below|upto|up to|within|max(?:imum)?|budget(?: of)?|less than)\s*(?:₹|rs\.?|inr)?|₹|\b(?:rs\.?|inr))\s*(\d+(?:\.\d+)?)\s*(k)?\b/gi,
      ),
  ];
  return Math.min(
    ...amounts.map((m) => Math.floor(Number(m[1]) * (m[2] ? 1000 : 1))),
  );
}
export function interpret(query: string, catalogue: Item[]) {
  const limit = queryLimit(query);
  const size = query
    .match(/\b(?:size\s*[:=-]?\s*|in\s+)(xs|s|m|l|xl)\b/i)?.[1]
    ?.toUpperCase();
  const store = [
    ...new Set(catalogue.flatMap((p) => p.offers.map((o) => o.store))),
  ].find((name) =>
    ["from", "on", "at"].some((prefix) =>
      has(normalize(query), prefix + " " + normalize(name)),
    ),
  );

  const signals: Signal[] = [];
  const requirements: string[] = store ? [store] : [];
  const checks: ((item: Item) => boolean)[] = [];
  const add = (label: string, weight: number, test: Signal["test"]) =>
    signals.push({ label, weight, test });
  let text = phrases(query);
  if (store)
    text = text
      .replace(
        new RegExp("\\b(?:from|on|at) " + normalize(store) + "\\b", "g"),
        " ",
      )
      .trim();
  if (
    /\b(?:college fest|campus fest|college festival|party|date night|night out|clubbing|concert|fest)\b/.test(
      text,
    )
  ) {
    add("Going out", 2, (p) => p.style === "Going out");
    text = text.replace(
      /\b(?:college fest|campus fest|college festival)\b/g,
      " ",
    );
  }
  if (has(text, "cute"))
    add(
      "Cute details",
      1,
      (p) => p.style === "Coquette" || /bow|lace|floral/i.test(p.name),
    );
  if (/\b(?:campus|everyday|casual)\b/.test(text))
    add("College basics", 1, (p) => p.style === "College");
  if (has(text, "minimal"))
    add("Minimalist", 1, (p) => p.style === "Minimalist");
  const [strict, ...tail] = text.split(
    /\b(?:preferably|ideally|prefer|if possible)\b/,
  );
  const soft = tail.join(" ");
  for (const key of [
    "category",
    "colour",
    "brand",
    "material",
    "style",
  ] as const) {
    const options = [
      ...new Set([
        ...catalogue.map((p) => p[key]),
        ...(key === "colour"
          ? [
              "Green",
              "Yellow",
              "Purple",
              "Beige",
              "Grey",
              "Orange",
              "Brown",
              "Red",
            ]
          : []),
      ]),
    ];
    const matches = (part: string) =>
      options.filter((value) => has(part, normalize(value)));
    const hard = matches(strict),
      preferred = matches(soft);
    if (hard.length) {
      requirements.push(hard.join(" or "));
      checks.push((p) => hard.includes(p[key]));
    }
    if (preferred.length)
      add(preferred.join(" or "), 3, (p) => preferred.includes(p[key]));
  }
  for (const trait of [
    "square neck",
    "scoop neck",
    "wide leg",
    "high rise",
    "fitted",
    "bow",
    "striped",
    "mini",
    "floral",
    "midi",
    "oversized",
    "lace",
    "straight",
    "embroidered",
    "relaxed",
    "tailored",
    "printed",
    "bias cut",
  ]) {
    if (has(text, trait)) add(trait, 3, (p) => has(normalize(p.name), trait));
  }
  if (size) requirements.push("Size " + size);
  if (Number.isFinite(limit))
    requirements.push("Up to ₹" + limit.toLocaleString("en-IN"));
  const understood =
    !query.trim() || requirements.length > 0 || signals.length > 0;
  const total = signals.reduce((n, x) => n + x.weight, 0);
  return {
    size,
    store,
    limit,
    requirements,
    preferences: signals.map((x) => x.label),
    understood,
    accepts: (p: Item) => understood && checks.every((test) => test(p)),
    evaluate: (p: Item) => {
      const hits = signals.filter((x) => x.test(p));
      const match = total
        ? (100 * hits.reduce((n, x) => n + x.weight, 0)) / total
        : 100;
      const reason = hits.length
        ? "Matches " + hits.map((x) => x.label.toLowerCase()).join(" · ") + "."
        : undefined;
      return { match, reason };
    },
  };
}

export type Preferences = {
  size: string;
  store: string;
  budget: string;
  saved: number[];
};
export function recommend(catalogue: Item[], profile: Preferences) {
  const liked = catalogue.filter((p) => profile.saved.includes(p.id));
  return catalogue
    .map((p) => {
      const eligible = p.offers.filter(
        (o) => !profile.size || o.sizes.includes(profile.size),
      );
      const reasons: string[] = [];
      let score = 0;
      if (profile.size && eligible.length) {
        score += 6;
        reasons.push("Available in " + profile.size);
      }
      if (profile.budget && eligible.some((o) => o.cost <= +profile.budget)) {
        score += 4;
        reasons.push("Within your budget");
      }
      if (
        profile.store &&
        eligible.some(
          (o) =>
            o.store === profile.store &&
            (!profile.budget || o.cost <= +profile.budget),
        )
      ) {
        score += 2;
        reasons.push("Available at " + profile.store);
      }
      if (
        !profile.saved.includes(p.id) &&
        liked.some((x) => x.style === p.style && x.category === p.category)
      ) {
        score += 2;
        reasons.push("Similar to a saved style");
      }
      return {
        p,
        offer: eligible[0] ?? p.offers[0],
        score,
        reason: reasons.join(" · "),
      };
    })
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id);
}
