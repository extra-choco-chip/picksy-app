# Cross-retailer matching

Run these commands from frontend with Node 24.

```sh
npm run match
npm run match -- path/to/listings.json
npm test
```

The [sample listings](../frontend/matching/listings.json) are synthetic. The review tool compares an array of retailer records with the bundled catalogue and [three demonstration reference codes](../frontend/matching/references.json). Each input needs a retailer and retailer-specific SKU. Supply manufacturerCode, name, brand, category, colour, material and style as strings where known. Keep unverified retailer identifiers out of the reference file.

## Interpreting the output

| Decision | Score | Evidence |
|---|---|---|
| exact | 100 | A single reference agrees on brand and manufacturer code plus category, colour and material. |
| review | 0 | A brand and code coincide but a required field is missing, conflicts or there are multiple candidates. |
| similar | 50–89 | Same category and at least one shared design term. |
| aesthetic | 30–45 | Shared style label without a stronger match. |
| unrelated | 0 | No useful evidence. |

Scores are rule weights, not measured probabilities. Always read the decision first. A similar style starts at 50 and adds up to 30 for overlap of distinct design terms, 5 for material and 4 for colour. A shared aesthetic starts at 30 and adds 10 for colour and 5 for category. Design terms come from English product names. A new naming convention can change results.

Brand and attribute comparisons ignore case and repeated spaces. Manufacturer codes preserve punctuation, case and leading zeroes. SKU equality across different retailers has no special meaning. Price and rating do not establish identity.

## Review before import

The tool prints a proposed product ID. Verify the manufacturer evidence and variant with the merchant before associating a listing. A product ID is different from the listing ID required by the [CSV importer](retailer-import.md). The tool never writes a mapping or merges prices. The storefront compares existing grouped offers and uses the resemblance rules for alternative cards. Shoppers can expand **Why this pick?** to inspect the reason.

Before production, evaluate on independently labelled pairs of real listings with permission to use the data. Include same-name garments from different brands, code reuse, conflicting colours and missing metadata. Track false merges and missed matches separately.
