# First merchant pilot

Start with an Indian fashion store that uses Shopify, prices its catalogue in INR and can share a small product-only export. Contact the owner or ecommerce team through their public business channel. A sample of 10–20 products is enough to test their format.

## Suggested message

> Hi! I’m building Picksy, a fashion search prototype that links shoppers directly to brands. Would you be open to a free pilot with 10–20 of your products? I’d like to test a Shopify product CSV privately. Could you confirm which fields we may display publicly, whether we may retain dated price and size history, and how often you could send updates? We only need product titles, handles, prices, publication status and size options, with stock if available. Please exclude customer, order, supplier and cost data. We don’t need store access or credentials.

Confirm the storefront domain, export date, INR currency, inventory locations and any removal requirements. Keep private testing, public display, images and historical tracking separate when recording permissions. No message is sent automatically.

## Technical walkthrough

Use Python 3.10+ and Node 24. See Shopify’s [product export](https://help.shopify.com/en/manual/products/import-export/export-products) and [CSV column guide](https://help.shopify.com/en/manual/products/import-export/using-csv).

1. Work in a private copy for initial tests. Add the reviewed storefront to frontend/merchants.json as a mapping such as `{"Example":"shop.example"}`. Confirm the store uses /products/ followed by the handle. The committed registry starts empty.
2. In backend/retail create the ignored private folder and put only the approved product export there. Use the actual export date. Omitting the output flag previews counts.
3. Use a disposable database for testing. Set PICKSY_DATABASE_URL privately. The sync step stores dated rows and exports all latest records in that database. Run it only with permission to retain the data.

```sh
python -m unittest -v test_shopify
python shopify.py private/products.csv --store Example --currency INR --date 2026-12-14
python shopify.py private/products.csv --store Example --currency INR --date 2026-12-14 --output private/batch.json
npm ci
node sync.mjs private/batch.json private/preview.json
```

Inspect the private preview and verify links against the storefront. Public display requires a separate review before replacing frontend/public/retail.json and rebuilding. Avoid publishing a mixed database containing private tests. Keep raw exports, credentials and agreements out of Git.

## Limits

- Active, published products only. The importer uses the handle as a product key. A handle change requires reconciliation.
- One whole-rupee price per product. Mixed prices or fractional amounts stop the batch for review. Only the approved output fields are retained.
- Stock defaults to unknown. Use `--single-location` only for a confirmed single-location export. Size counts require Shopify inventory tracking, a size option, quantities and a policy that stops purchases when stock runs out. Sizes are combined across colours. They describe the export date.
- Missing rows do not delete old reviews. Reconcile removals manually before publishing. No image import, live monitoring or scheduler is enabled. Repeated imports on the same date must agree.
