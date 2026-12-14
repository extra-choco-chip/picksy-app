# Changelog

## Unreleased

- Import English screenshot details on device and review prices and size labels before saving a wishlist item without a URL.
- Save, edit and compare external product links in a browser-local wishlist without contacting the retailer.
- Search 28 additional product links by store and style, even when historical prices are unavailable.
- Convert merchant Shopify CSV exports to dated INR listings and show large retailer result sets in smaller batches.
- Add searchable H&M India and AJIO product links with historical prices and a separate PostgreSQL import.
- Return from products with browser Back, dismiss dialogs with Escape and keep shopping when browser storage fails.
- Compare a local photo with catalogue images and filter the visually closest styles by size, store and budget.
- Track observed prices by size and catch up on price drops, restocks and new saved-search matches in the browser.

- Interpret shopping preferences separately from size, retailer and budget constraints. Explain personalised picks.

- Review candidate identities and expand recommendations to see shared design details.

- Preview and apply retailer CSV updates with a reviewed SKU mapping and transactional rollback.

- Added optional PostgreSQL storage for listings and observations. Saved items keep their identity when another garment sells out.

- Added a Go catalogue endpoint, JSON contract and optional API-backed React build.

- Compare prices for the selected size against the all-size average. Keep price alerts separate by size.
- Review and remove filters without losing the search. Cancel uncommitted changes by closing the dialog.
- Split the frontend into screen components and isolate shopper preferences.

## v0.1.0 · 12 December 2026

- Imported the React, TypeScript and Vite prototype with a local fashion catalogue.
- Added cross-store comparisons, ranking, price history and simulated alerts.
- Added regression tests for search, grouping and offer eligibility.
