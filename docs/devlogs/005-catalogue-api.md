# 005 · From a local array to an HTTP response

12 December 2026 · [Issue #3](https://github.com/extra-choco-chip/picksy-app/issues/3)

## Decision

Start with one read-only request. A catalogue of 16 garments is small enough to load once and filter in React. Each product has a stable numeric ID and a list of offers. A store can change its price without changing the garment a shopper saved.

The Go process reads an embedded [sample snapshot](../../backend/catalogue.json) at startup. In API mode, React requests the [catalogue](../catalogue-api.md) before rendering the shopping screens. A failed load offers a retry. The standalone demo uses the original local data.

## Verification

The TypeScript loader fetched 16 garments with 31 offers from the running Go server. The response passed schema validation and matched the local catalogue. For XS, a ₹1,000 ceiling excludes every offer on the burgundy top. At ₹1,100 AJIO qualifies.

Go tests cover GET, HEAD, unknown paths and unsupported methods. The frontend tests check that reordered products preserve existing saves and duplicate offer IDs are rejected.

## Trade-off

The two snapshots must stay in sync. A comparison test catches drift. Before connecting a database, replace array-index lookups with ID lookups so retired products cannot shift saved items.
