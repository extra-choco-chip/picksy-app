# Run Picksy with PostgreSQL

Use a dedicated local PostgreSQL database and a role that owns it. The example assumes Go 1.24+, Node 24, and PostgreSQL with its command-line tools on PATH. For the standalone demo, the [original setup](../README.md) still works.

## Windows PowerShell

From the repository root, build the API client, create the database once, and start the server. Replace the example role with your local PostgreSQL role. The PostgreSQL client can read a password from your local pgpass file. Keep credentials out of Git.

```powershell
cd frontend
npm ci
npm run build:api
cd ../backend
createdb -h localhost -U picksy picksy_dev
$env:PICKSY_DATABASE_URL = "postgres://picksy@localhost:5432/picksy_dev?sslmode=disable"
go run . -init-db
go run . -web ../frontend/dist
```

On macOS or Linux use `export PICKSY_DATABASE_URL='postgres://picksy@localhost:5432/picksy_dev?sslmode=disable'` instead of the PowerShell assignment. This example uses a local connection only.

Open [Picksy](http://127.0.0.1:8080) or [the catalogue](http://127.0.0.1:8080/api/v1/catalogue). For later runs start only the last command with the environment variable set. The server reads the latest committed inventory on each request. Reload the page to fetch it again.

## Storage model

| Table | Identity | Stores |
|---|---|---|
| products | Garment ID | Brand, style, material, colour and ratings |
| retailers | Retailer ID | Unique store name |
| listings | Listing ID | Garment, retailer, seller, URL, delivery and returns |
| observations | Listing ID and timestamp | Whole rupees and the complete set of available sizes |

The [schema](../backend/schema.sql) and seed run in one transaction. Repeating initialization skips existing records. It does not reset prices or upgrade existing table definitions. The original 16 products and 31 offers are mock data. Shopper saves and alerts remain in browser storage.

## Try a stock change

In a local development database, run this SQL in a transaction. The example rolls back so it leaves the snapshot unchanged.

```sql
BEGIN;
INSERT INTO observations (listing_id, observed_at, price_inr, sizes)
SELECT listing_id, max(observed_at) + interval '1 hour', 799, ARRAY['XS']
FROM observations WHERE listing_id = '0-myntra' GROUP BY listing_id;

SELECT price_inr, sizes, observed_at
FROM observations WHERE listing_id = '0-myntra'
ORDER BY observed_at DESC;
ROLLBACK;
```

An empty size array means sold out. Each listing has one price shared by all available sizes. The API build uses [recorded history](price-monitoring.md) when connected to PostgreSQL.

## Tests

Run `go test ./...` in backend. To include the database test set `PICKSY_TEST_DATABASE_URL` to a dedicated test database where the role can create schemas. Run `go test -count=1 -v ./...`. The test creates an isolated schema and rolls the transaction back.

To compare a freshly seeded server with the local fixture, set `PICKSY_TEST_URL` to `http://127.0.0.1:8080/api/v1/catalogue` in a second terminal and run `npm test` in frontend. This comparison expects unchanged sample prices and inventory.
