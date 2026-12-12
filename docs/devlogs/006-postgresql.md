# 006 · When the cheapest listing sells out

12 December 2026 · [Issue #9](https://github.com/extra-choco-chip/picksy-app/issues/9)

## Decision

Separate the garment from its retailer listings. Store a new observation whenever a price or size set changes. The query picks each listing’s most recent observation before checking for stock. Filtering empty sizes first would accidentally resurrect an older offer.

## What the tests caught

The original React client treated a saved ID as an array position. When garment 0 sold out, position 0 would have pointed to garment 1. The client now resolves saved IDs explicitly and leaves unavailable saves in browser storage.

## Verification

The database test changed the Myntra offer to ₹799 for XS and replayed the seed. The newer observation survived. Selling out that listing moved the lowest price to ₹1,049. Selling out every listing removed the garment from results. Restocking brought it back with the original ID.

After two imports and a PostgreSQL restart, the running Go endpoint still matched the original fixture. Nine frontend tests passed, including an empty catalogue and missing saved IDs.

## Scope

The database stores sample catalogue data. Live ingestion, shopper accounts and a chart based on stored observations remain future work. See the [local setup guide](../postgresql.md).
