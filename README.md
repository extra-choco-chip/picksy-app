# Picksy

**Find your style. Buy at the right time.**

Picksy helps shoppers in India compare the same garment across stores and decide whether to buy now or wait.

![Weekend edit](frontend/public/edit.jpg)

## Try the prototype

Use Node.js 24 and npm. From the repository root run

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL Vite prints. Search for **burgundy fitted top under ₹1,200**. Select XS and see why the ₹899 offer drops out. Set an alert below ₹800, then open Saved → Updates → Simulate next update.

## What works in the prototype

Open **Saved → Wishlist** and choose **Import screenshot** or paste a product link. Crop the screenshot to English product details, check the suggested fields, select a size and save. A name is enough without a link. Only confirmed details are saved locally. Prices do not update automatically.

Use **Retailer finds** on Home to search [28 brand links](docs/devlogs/015-open-discovery.md) and [four historical listings](docs/retailer-pilot.md). Try “navy” under Jaipur Cloth or “lace dresses” under House of S. Check price and size on the store page. The main search and alerts still use sample data.

- Browse 16 sample garments across 11 retailers and compare offers by size, price, delivery and returns.
- Search by keywords, filter results and adjust ranking weights.
- Explore price history, save searches and simulate price drops and restocks.

The demo catalogue, offers, ratings and price histories are illustrative. Product images are AI-generated. [Image search](docs/devlogs/011-image-search.md) compares colour, layout and texture in your browser. Try the camera button with a centred garment photo and refine the results with Filters. Demo links open retailer homepages. Preferences and saved items live in browser storage. The optional [Go catalogue API](docs/catalogue-api.md) serves a sample snapshot. With PostgreSQL connected, [price monitoring](docs/price-monitoring.md) uses imported observations and checks for changes while Picksy is open.

## Development

Explore the [search examples and ranking rules](docs/search.md).

For persistent sample inventory, follow the [PostgreSQL setup guide](docs/postgresql.md).
Try the [CSV importer](docs/retailer-import.md) with synthetic price and stock updates.
Review [cross-retailer matches](docs/product-matching.md) with `npm run match` from frontend.

Run these checks from `frontend/` with Node.js 24.

```sh
npm test
npm run check
npm run build
```

Start with [catalogue and ranking](frontend/data.ts), [shopping screens](frontend/screens), [shopper preferences](frontend/useShopper.ts) or [cards and price history](frontend/Cards.tsx).

## Build journal

- [First prototype and engineering decisions](docs/devlogs/001-first-prototype.md)
- [Size-specific price guidance](docs/devlogs/002-size-pricing.md)
- [Mobile search filters](docs/devlogs/003-mobile-filters.md)
- [Separating the shopping screens](docs/devlogs/004-shopping-screens.md)
- [First Go catalogue API](docs/devlogs/005-catalogue-api.md)
- [PostgreSQL and sold-out listings](docs/devlogs/006-postgresql.md)
- [Retailer import experiment](docs/devlogs/007-retailer-import.md)
- [Matching across retailers](docs/devlogs/008-product-matching.md)
- [Understanding shopping preferences](docs/devlogs/009-search-intent.md)
- [Building price and restock alerts](docs/devlogs/010-price-monitoring.md)
- [From sample tops to visual search](docs/devlogs/011-image-search.md)
- [Preparing the MVP for review](docs/devlogs/012-release-review.md)
- [The first real retailer listings](docs/devlogs/013-retailer-pilot.md)
- [Testing 500 products before the first merchant export](docs/devlogs/014-merchant-import.md)
- [Finding Indian brands without a merchant account](docs/devlogs/015-open-discovery.md)
- [Comparing links without scraping](docs/devlogs/016-wishlist.md)
- [Screenshot import and the Westside experiment](docs/devlogs/017-screenshot-import.md)
- [Merchant pilot and sample request](docs/merchant-import.md)
- [Release checklist and browser tests](docs/release-review.md)
- [Roadmap](docs/roadmap.md)
- [Release history](CHANGELOG.md)
- [Devlog template](docs/devlogs/template.md)

For each feature, open an issue with a shopper scenario and acceptance criteria. Create a branch, add tests, record decisions in a numbered devlog and link the issue in the pull request. Update the changelog when cutting a release.
