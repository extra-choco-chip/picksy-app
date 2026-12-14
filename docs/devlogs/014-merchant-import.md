# 014 · Can Picksy handle 500 products?

[Issue #25](https://github.com/extra-choco-chip/picksy-app/issues/25) separated two questions. Can the software process a larger catalogue? Can we get permission to use one?

For the first question we generated 1,000 synthetic variant rows for 500 products in an isolated workspace. One size had inventory and one was sold out. The Python converter produced 500 records. PostgreSQL added 500 reviews and added zero on replay. At a 360-pixel viewport Chromium showed eight links, expanded to twenty and found style-499 outside the first batch. The four reviewed retailer links stayed unchanged.

For the second question we chose a merchant-provided CSV as a low-cost starting point. The [pilot guide](../merchant-import.md) includes a message for the store owner and the private preview workflow. We still need a merchant export before measuring genuine catalogue coverage or deciding on a refresh schedule.
