# Retailer price and stock imports

The first importer accepts a local CSV of whole-rupee prices and available sizes for existing listings. All included records and SKU codes are synthetic. The API still identifies the catalogue as mock. This is a development pipeline, with no retailer connection or scheduled job.

## Choosing a source

- [Flipkart product reference](https://affiliate.flipkart.com/api-docs/af_prod_ref.html) documents SKU IDs, stock, sizes and selling prices. Its [API terms](https://affiliate.flipkart.com/api-docs/af_tou.html) restrict similar or competing platforms. Resolve eligibility with Flipkart before integrating.
- [Amazon India participation requirements](https://affiliate-program.amazon.in/help/operating/participation), clause 31, require separate agreement for price tracking or alerts.
- Start with an opt-in export from a merchant that permits comparison, price retention and alerts. Confirm permitted fields, attribution, refresh intervals and retention limits before using real records. Do not commit private exports.

## Try the synthetic batch

Use a fresh [development database](postgresql.md) with PICKSY_DATABASE_URL set. Run these commands from backend. The first previews the batch and rolls it back. The second persists it in that development database.

```sh
go run . -retailer Flipkart -mapping examples/mapping.csv -import-csv examples/updates.csv
go run . -retailer Flipkart -mapping examples/mapping.csv -import-csv examples/updates.csv -commit
```

Refresh the API-backed app. Black wide-leg trousers should drop from ₹949 to ₹849 with XS and M available at that store. The pink kurti should lose one retailer offer. Run the second command again and expect zero new observations. The seed command intentionally preserves these changes. Use a separate clean database for fixture comparisons.

## Feed contract

The [reviewed mapping](../backend/examples/mapping.csv) links one merchant SKU to one listing for a named retailer. The [update file](../backend/examples/updates.csv) contains one record per changed SKU. Both files require exact headers and at most 10,000 data rows.

| Column | Meaning |
|---|---|
| sku | Merchant identifier matched exactly against the mapping |
| observed_at | RFC 3339 with time zone, whole seconds, no future times |
| price_inr | Positive integer rupees for the entire listing |
| sizes | Complete available set, separated by pipes, drawn from XS, S, M, L and XL. Empty means sold out. |

Omitted listings stay unchanged. Do not use partial size lists or combine variants with different prices. Normalize merchant-specific formats before importing. New garments and new listing identities require separate review.

The importer checks retailer ownership, locks listings in a consistent order and appends observations in one transaction. An exact replay of the newest state is a no-op. Older or conflicting timestamps, duplicate SKUs and invalid values reject the batch. A preview does not reserve the database state. Commit revalidates the batch.
