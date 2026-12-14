# 017 · Reading a screenshot and checking Shopify coverage

[Issue #31](https://github.com/extra-choco-chip/picksy-app/issues/31) started with a shopper who has a screenshot but no product link. We tested two independent ideas. The wishlist reads images locally. A separate developer experiment checks whether Shopify can find products from specific stores.

## Saved → Wishlist → Import screenshot

Choose a cropped English PNG, JPEG or WebP up to 10 MB and 16 megapixels. The first scan loads roughly 6.7 MB of OCR assets from Picksy. The build prepares the Tesseract worker, runtime and English model locally. The image stays in the browser. No screenshot or raw OCR text is added to the saved record.

Review the item name, brand, price and size. The parser recognises a limited set of brands and clothing keywords. Choose between multiple detected prices and confirm ambiguous currency. Size labels alone cannot verify availability. Saving requires a name or a public HTTPS link.

In Chromium, a synthetic screenshot of a black midi dress exposed two recognition errors. Three sizes merged into SML and the rupee glyph looked like yen. The parser splits SML on labelled size lines and asks the shopper to confirm unclear currency. At 360 and 1280 pixels the test verified field suggestions, a manual price correction, a chosen size, a reload and only first-party GET requests. Real screenshots with busy backgrounds or regional languages still need testing.

## Shopify India experiment · 14 December 2026

From the repository root, run a single development query with Python 3.

```sh
python backend/retail/catalog_probe.py "Westside black dress" westside.com
```

The [probe](../../backend/retail/catalog_probe.py) sends a text query using Shopify’s documented example agent profile, Indian shipping destination and INR context. It prints the number of results with an INR variant on the expected host. It never reads wishlist data or writes catalogue records.

| Query prefix before “black dress” | Matching products in the first five |
|---|---|
| Westside | 5 initially, 4 on repeat |
| Savana | 0 |
| NEWME | 0 |
| Zara | 0 |

We cross-checked [one Westside result](https://www.westside.com/products/wardrobe-black-textured-shift-dress-301087616). Other sellers used some of the search terms in item titles. A single query cannot establish that a store is absent from the catalogue.

[Shopify's authentication guidance](https://shopify.dev/docs/agents/profiles/auth-and-rate-limiting) advises against anonymous production traffic. Before shipping search, use a Picksy agent profile and appropriate credentials, check the permitted uses of results and validate the seller on every request. This experiment provides no ongoing feed or price history.
