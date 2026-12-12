# Try price monitoring

Follow the [PostgreSQL setup](postgresql.md) with a fresh development database. Keep PICKSY_DATABASE_URL set in both terminals. Build the frontend with `npm run build:api` from frontend and serve it with `go run . -web ../frontend/dist` from backend.

1. Open the demo trousers (product 4). Set a price alert below ₹900 for M and request an XL restock. Leave notifications enabled. The first check establishes the baseline.
2. From backend, run the first command below. In Saved → Updates, choose **Check now**. M has fallen from ₹949 to ₹849.
3. Run the second command and check again. XL is available at ₹849. Repeat the command and check again to confirm the inbox stays unchanged.

```sh
go run . -retailer Flipkart -mapping examples/mapping.csv -import-csv examples/updates.csv -commit
go run . -retailer Flipkart -mapping examples/mapping.csv -import-csv examples/restock.csv -commit
```

The example timestamps are fixed in December 2026. For chart tests outside the 90-day window, use recent, increasing timestamps after the seed and before the current time.

## How to read the results

The chart compares the current best price with the mean of earlier available observations in the selected window. Each observation counts once, regardless of how long the price lasted. A sold-out interval has no price. The chart needs two available observations to show a comparison.

Picksy requests data every minute while open, on focus and on demand. The browser can replay price and stock transitions within the available history on return. A price must fall strictly below the target. Another alert requires the condition to clear first. Saved searches compare the latest results with the last check, so brief matches between checks can be missed.

The latest 100 updates and watch states stay in this browser. Clearing site data resets them. There is no email, push delivery or live retailer feed. The standalone demo uses simulated updates.
