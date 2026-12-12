import type { Item } from "./data";

type Garment = Pick<
  Item,
  "name" | "brand" | "category" | "colour" | "material" | "style"
>;
export type Candidate = Partial<Garment> & {
  retailer: string;
  sku: string;
  manufacturerCode?: string;
};
export type Reference = Garment & { id: number; manufacturerCode?: string };
type Kind = "exact" | "similar" | "aesthetic" | "review" | "unrelated";
type Verdict = { kind: Kind; score: number; reason: string };

function normalize(value?: string) {
  return (value ?? "")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ");
}
function same(a?: string, b?: string) {
  return !!normalize(a) && normalize(a) === normalize(b);
}
function words(name?: string) {
  const generic = new Set([
    "top",
    "tops",
    "dress",
    "shirt",
    "jeans",
    "trousers",
    "kurti",
    "skirt",
    "women",
    "womens",
    "leg",
    "neck",
    "rise",
    "detail",
    "cut",
    "trim",
  ]);
  return new Set(
    normalize(name)
      .replace(/\b(square|scoop|v)[ -]neck\b/g, "$1neck")
      .split(/[^a-z0-9]+/)
      .filter((x) => x.length > 1 && !generic.has(x)),
  );
}

// These scores rank evidence, not probabilities. They cannot authorize a merge.
function resemblance(a: Partial<Garment>, b: Garment): Verdict {
  const left = words(a.name),
    right = words(b.name);
  const shared = [...left].filter((x) => right.has(x));
  if (same(a.category, b.category) && shared.length) {
    const overlap = shared.length / new Set([...left, ...right]).size;
    return {
      kind: "similar",
      score:
        50 +
        Math.round(30 * overlap) +
        (same(a.material, b.material) ? 5 : 0) +
        (same(a.colour, b.colour) ? 4 : 0),
      reason:
        "Both are " +
        b.category.toLowerCase() +
        " and share " +
        shared
          .map((x) => "“" + x.replace(/neck$/, "-neck") + "”")
          .join(" and ") +
        ".",
    };
  }
  if (same(a.style, b.style)) {
    return {
      kind: "aesthetic",
      score:
        30 +
        (same(a.colour, b.colour) ? 10 : 0) +
        (same(a.category, b.category) ? 5 : 0),
      reason: "Both fit the “" + b.style + "” edit.",
    };
  }
  return {
    kind: "unrelated",
    score: 0,
    reason: "No shared design details or style.",
  };
}

export function compareCandidate(a: Candidate, b: Reference): Verdict {
  // Keep manufacturer punctuation and leading zeros. A shop SKU is local to its retailer.
  const code = a.manufacturerCode?.trim();
  if (code && code === b.manufacturerCode?.trim() && same(a.brand, b.brand)) {
    const fields = ["category", "colour", "material"] as const;
    const conflicts = fields.filter((k) => !same(a[k], b[k]));
    if (conflicts.length)
      return {
        kind: "review",
        score: 0,
        reason: "Check missing or conflicting " + conflicts.join(", ") + ".",
      };
    return {
      kind: "exact",
      score: 100,
      reason:
        "Brand, reviewed manufacturer code, category, colour and material agree.",
    };
  }
  return resemblance(a, b);
}

export function resolveCandidate(input: Candidate, references: Reference[]) {
  const matches = references.map((ref) => ({
    productId: ref.id,
    ...compareCandidate(input, ref),
  }));
  const identity = matches.filter(
    (x) => x.kind === "exact" || x.kind === "review",
  );
  if (identity.length > 1)
    return {
      kind: "review",
      score: 0,
      reason: "Multiple records share this brand and code.",
      productId: null,
    };
  if (identity.length === 1) return identity[0];
  const best = matches.sort(
    (a, b) => b.score - a.score || a.productId - b.productId,
  )[0];
  return best?.score
    ? best
    : {
        kind: "unrelated",
        score: 0,
        reason: "Insufficient evidence.",
        productId: null,
      };
}

export function alternatives<T extends { p: Item }>(
  anchor: Item,
  choices: T[],
) {
  return choices
    .flatMap((choice) => {
      if (choice.p.id === anchor.id) return [];
      const result = resemblance(anchor, choice.p);
      if (!result.score) return [];
      return [
        {
          ...choice,
          label: result.kind === "similar" ? "Similar style" : "Same aesthetic",
          reason: result.reason,
          score: result.score,
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}
