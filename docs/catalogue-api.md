# Catalogue API v1

The first endpoint delivers the complete sample catalogue in one response. React handles filtering and ranking locally. No account or database is required.

## Read the catalogue

`GET /api/v1/catalogue` returns HTTP 200 and JSON. See [the full example](../backend/catalogue.json) and [the validation schema](catalogue.schema.json). HEAD returns the same headers without a body. Other methods return 405. Unknown paths return 404.

| Field | Meaning |
|---|---|
| currency | INR. All prices are integer rupees. |
| source | mock. The observation times are illustrative. |
| products[].id | Stable garment ID used for saves, image names and links. |
| products[].price | Lowest available offer across sizes, used as a benchmark. |
| products[].rating, quality | Sample scores out of 5 and 100 respectively. |
| offers[].id | Stable listing ID, independent of price or stock. |
| offers[].store, seller, url | Retailer, sample seller and retailer homepage. |
| offers[].cost, sizes | Price and available sizes on this listing. |
| offers[].days, returns | Estimated delivery time and return window in days. |
| offers[].observedAt | UTC timestamp of this sample observation in RFC 3339 format. |

Offers belong to a single garment and are sorted by increasing cost. A similar style gets a separate garment ID. IDs must survive reordering. This prototype uses numeric IDs 0 through 15 and local images. A future feed needs an explicit image URL and support for catalogue additions.

## Example decision

For garment 0, Myntra offers M for ₹899. AJIO offers XS for ₹1,049. XS with a ₹1,000 ceiling yields no match. Raising the ceiling to ₹1,100 yields AJIO. Apply both conditions to each offer before ranking.

## Run locally

With Go 1.24+ and Node 24, run these from the repository root.

```sh
cd frontend
npm ci
npm run build:api
cd ../backend
go test ./...
go run . -web ../frontend/dist
```

Open http://localhost:8080 to use the Go-backed storefront. Inspect http://localhost:8080/api/v1/catalogue for the raw response. Omit the web flag for API-only mode. The standalone Vite demo continues to use bundled data.

The fixture is a snapshot. Run the frontend tests when editing either source to catch drift. For persistent storage see [PostgreSQL setup](postgresql.md). With PICKSY_DATABASE_URL set, each request reads the latest observations. Database failures return HTTP 503. Products with no available sizes are omitted, so the array may be empty. The source remains mock.

## Optional history

PostgreSQL responses include `history.asOf` in UTC and `history.series` keyed by product ID, including sold-out products. Each series contains ascending points like `{"at":"2026-12-12T06:10:00Z","prices":{"any":849,"M":849}}`. Each price is the lowest available INR offer for that size. Missing sizes are unavailable. The API returns 90 days of observations plus one earlier baseline per product where available. Current offers and history share a database snapshot. See [monitoring](price-monitoring.md).
