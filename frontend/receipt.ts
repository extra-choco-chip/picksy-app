export function suggest(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const brands =
    /^(savana|newme|westside|zara|littlebox|myntra|ajio|h&m|urbanic|freakins|uniqlo|hm)$/i;
  const brand = lines.find((l) => brands.test(l)) ?? "";
  const prices = [
    ...new Set(
      [
        ...text.matchAll(
          /(?:₹|\bINR|\bRs\.?)\s*([0-9][0-9,]*(?:\.\d{1,2})?)(?![\d.])/gi,
        ),
      ]
        .map((m) => m[1].replaceAll(",", ""))
        .filter((p) => Number(p) > 0),
    ),
  ];
  const sizes = [
    ...new Set(
      lines.flatMap((l) => {
        const parts = l
          .replace(/^(?:select |choose )?sizes?\s*:?/i, "")
          .trim()
          .toUpperCase()
          .split(/[ ,|/]+/);
        if (parts.length === 1 && parts[0] === "SML" && /size/i.test(l))
          return ["S", "M", "L"];
        return parts.every((p) =>
          /^(?:XXS|XS|S|M|L|XL|XXL|XXXL|[2-6]XL)$/.test(p),
        )
          ? parts
          : [];
      }),
    ),
  ];
  const title =
    lines.find(
      (l) =>
        /\b(?:dress|kurti|kurta|jeans|shirt|top|skirt|trousers|pants|saree|sari|anarkali|blouse|hoodie|sweater|jacket|blazer|shorts|suit|jumpsuit|cardigan|tee|co-ord|gown|sweatshirt)\b/i.test(
          l,
        ) && !/(₹|\bINR\b|\bRs\b|%|https?:)/i.test(l),
    ) ?? "";
  // The English model sometimes reads the rupee glyph as yen.
  // Keep these numbers separate until the shopper confirms the currency.
  const uncertain = [
    ...new Set(
      lines.flatMap((l) => {
        const m = l.match(/^(?:¥|￥)\s*([0-9][0-9,]*(?:\.\d{1,2})?)$/);
        return m ? [m[1].replaceAll(",", "")] : [];
      }),
    ),
  ];
  return { uncertain, brand, title: title.slice(0, 120), prices, sizes };
}
