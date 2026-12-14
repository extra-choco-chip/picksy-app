# Retailer pilot

Home → Retailer finds searches a separate set of reviewed Indian product pages by store, title and article code. Prices are in INR. The review date is when we looked at an indexed copy. The retailer may have changed the price earlier or later. Current size availability is unknown. Open the product link to check before buying.

## Sources reviewed on 14 December 2026

| Product and source | Previously listed price | Approximate age of indexed copy at review |
|---|---:|---|
| [H&M black ribbed tee](https://www2.hm.com/en_in/productpage.1150470001.html) | ₹499 | Three months |
| [H&M blue wide-leg jeans](https://www2.hm.com/en_in/productpage.1293300003.html) | ₹1,199 | One week |
| [H&M white cotton shirt](https://www2.hm.com/en_in/productpage.1134781001.html) | ₹799 | Two weeks |
| [AJIO Avaasa black kurta](https://www.ajio.com/avaasa-mix-n-match-women-geometric-print-straight-kurta/p/443082858_black) | ₹422 | One week |

These links identify four distinct garments. They provide no evidence of a cross-store match. We leave ratings, images, alert histories and delivery promises out of these cards.

## Reproduce the import

The checked-in public JSON works with the standalone build. To regenerate it, use Node 24 and a development PostgreSQL database. Set PICKSY_DATABASE_URL in the process environment. From backend/retail run

```sh
npm ci
node sync.mjs reviewed.json ../../frontend/public/retail.json
node sync.mjs reviewed.json ../../frontend/public/retail.json
```

An empty database reports four new reviews followed by zero on replay. Only retail_reviews is touched. One store, article and review day can have one record. Conflicting same-day revisions roll back the batch. The export contains the latest review per article. A missing article in a later file retains its dated record. A disk failure after commit can be retried by replaying the same input.

## Feed handoff

For a permitted daily export, map rows into the shape of reviewed.json. Use whole rupees, a YYYY-MM-DD review day, source `feed` and sizes as an array of supplied labels. An empty array means sold out and null means unknown. The two pilot formats and explicitly [registered merchant domains](merchant-import.md) are accepted. Pass the mapped file as the first argument to sync.mjs after each delivery. Rebuild the frontend to ship the updated JSON. No polling job or retailer account is active.

[Flipkart documents](https://affiliate.flipkart.com/api-docs/af_register.html) affiliate registration and a private API token. Check access and permitted display, storage and price tracking before adding an adapter. [Amazon India section 21](https://affiliate-program.amazon.in/help/operating/agreement/) requires prior written approval for price tracking or alerts in approved mobile applications using Special Links. That specific mobile rule does not establish permission for a web app. A merchant-provided export with explicit terms for price history and size data is the preferred next experiment.
