# Search and recommendations

From frontend, run `npm test` with Node 24. To exercise the search cases alone, run `node --test intent.test.mjs`.

## Try these searches

| Search | Expected result with the demo catalogue |
|---|---|
| Something cute for a college fest under ₹1,500, preferably dark red and fitted | Balanced ranks the ₹899 burgundy top first. Pink styles remain eligible. |
| Black wide-leg pants for college | Black tailored trousers |
| Maroon top size XS on AJIO under ₹1,000 | No qualifying offer |
| Maroon top size XS on AJIO under ₹1,100 | AJIO at ₹1,049. Open the product to see XS selected. |
| Off-white kurta | Ivory embroidered kurti |

## How a query becomes results

1. [Interpret the words](../frontend/intent.ts). The parser uses a small English vocabulary and retailer names from the demo. It maps maroon and dark red to Burgundy. College fest suggests Going out, while College by itself selects the College collection.
2. Identify requirements. Recognised colours, categories, materials, brands and collection names before a preference cue constrain the main results. Multiple values within one attribute are alternatives. Explicit size, retailer and maximum price apply to one offer. Typed limits and filter limits combine using the lower ceiling. The prototype treats price ceilings as inclusive.
3. Score preferences. Preferably, ideally, prefer and if possible introduce softer attributes. Fit and design terms carry three points each. The Going out occasion carries two. Cute contributes one when a product has a bow, lace, floral detail or Coquette styling. The style score equals matched points divided by available points, expressed out of 100.
4. [Rank eligible offers](../frontend/data.ts). Balanced assigns 15% to style match. Closest match uses only that score. Price, quality and review sorts keep their original ordering criteria. Explicit filters still apply in every mode.
5. Show Required and Preferred summaries. Why this pick? lists matched signals where available. More like this may relax the query's style or colour, while retaining the selected filters and typed size, retailer and ceiling.

## Home

For you adds six points for size availability, four for an eligible offer in budget, two for a preferred retailer meeting those conditions and two for sharing a saved garment's category and style. A previously saved item cannot earn the last bonus. Ties use product ID. These profile preferences reorder the home feed. Shop my preferences applies them as filters.

## Limits

This is a deterministic parser. It can miss unfamiliar vocabulary or interpret only part of a query. It does not reliably handle negation, lower price bounds, multiple sizes or complex combinations. Review the visible interpretation when testing. The sample search outcomes do not establish accuracy on real shopping queries.
