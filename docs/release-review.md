# Picksy MVP release review

The current build is a candidate for a sample-data demo. The public release decision is still open.

## Repeat the standalone checks

From frontend, use Node.js 24 and a Python environment with Playwright. The browser test starts its own temporary loopback server and uses fresh browser contexts.

```sh
npm ci
npm run check
npm test
npm run build
python -m pip install playwright
python -m playwright install chromium
python tests/shopping.py
npm run build:api
```

Use CHROMIUM_PATH to select an installed Chromium executable. Run the shopping test after the standalone build because the API build requires a running backend. For the database checks see [PostgreSQL](postgresql.md) and [price monitoring](price-monitoring.md).

## Review evidence

| Area | Result |
|---|---|
| Shopping | Passed at 360 and 1280 CSS pixels in Chromium, with normal storage and blocked writes |
| Keyboard | Escape closed image search and returned focus to its trigger |
| Alerts | Rejected zero, saved an XS target of ₹800, verified it after reload with storage enabled and removed it |
| Reliability | Type checking, both builds, 31 frontend tests, Go tests, vet and PostgreSQL integration passed |
| Photo search | Repeated the [catalogue retrieval test](devlogs/011-image-search.md) with all 16 originals and 16 resized copies |

## Before announcing a public demo

- [ ] Check the deployed URL, direct product links and reloads on a real phone, Safari and Firefox.
- [ ] Complete keyboard and screen reader walkthroughs of results, filters, product pages and saved items. Check contrast and 200% zoom.
- [ ] Review what the selected host logs and publish a privacy notice covering browser storage, local photo processing and external retailer links.
- [ ] Verify the demo label, sample prices and simulated alerts on the deployed build. Record the reviewed commit and a rollback target before tagging a release.

## Before offering live shopping

Confirm permission for retailer data, verify individual product links and freshness, and test photo retrieval on independent examples with consent. Today the links lead to retailer homepages. Monitoring reads sample imports while the app is open and can catch up on return. There is no checkout or external notification service.
