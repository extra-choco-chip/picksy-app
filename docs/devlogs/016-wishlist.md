# 016 · Comparing links without scraping

[Issue #29](https://github.com/extra-choco-chip/picksy-app/issues/29) started with a shopper who wanted to compare clothes from stores that do not supply Picksy with product feeds.

Open Saved → Wishlist and paste a public HTTPS product link. Add an item name, INR price, size or note if useful. Save a second item and select Lowest price first. Unpriced items sort last. Edit a price to update the order.

Saving and comparing use browser storage. Opening a saved link visits the retailer. Avoid private checkout links because query parameters can contain personal information. Picksy strips common campaign tags and keeps variant parameters. Clearing site data removes the list. When storage writes fail, changes last only for the current visit.

## Checks

At 360 and 1280 pixels Chromium saved two links, reloaded them, compared prices, edited a price and removed an item. The browser test checked that no external request occurred during these steps. Unit tests cover unsafe URLs, duplicates, invalid stored entries and numeric sorting.

## Where automatic data might come from

- [Shopify Global Catalog](https://shopify.dev/docs/agents/profiles/auth-and-rate-limiting) is worth testing for product discovery. Anonymous traffic has shared limits and Shopify advises against using it in production. Coverage of the requested Indian storefronts remains unverified.
- [Awin product feeds](https://help.awin.com/developers/docs/downloading-a-list-of-your-product-feeds) are another option where the publisher has feed access. Verify each advertiser's display and retention terms before storing history.
- A shopper could supply a screenshot for local text recognition. Ask them to confirm the extracted price and size before saving. This is a future idea and would still capture only a moment in time.

No retailer accounts, scheduled checks or third-party subscriptions were added.
