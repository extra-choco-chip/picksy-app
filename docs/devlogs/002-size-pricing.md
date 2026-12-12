# 002 · Which price can I actually pay?

12 December 2026 · [Issue #1](https://github.com/extra-choco-chip/picksy-app/issues/1)

Selecting XS changed the store price to ₹1,049, but the advice still evaluated ₹899. That cheaper offer was unavailable in XS.

## Decision

Use the lowest in-stock offer for the selected size for both the headline and the recommendation. Keep the history labelled as an all-size benchmark. We only have one simulated series per garment, so we cannot tell whether XS itself is cheaper than usual.

Price targets now follow the selected size. Existing product-wide alerts remain available with no size selected. Sold-out sizes offer restock alerts instead of purchase advice.

## Checks

Automated tests cover the burgundy top at 30, 60 and 90 days. M at ₹899 is below the average and XS at ₹1,049 is above it. XL has no price or recommendation. Future retailer feeds should record price and availability by size and timestamp.
