# 013 · Why was every item a demo?

[Issue #23](https://github.com/extra-choco-chip/picksy-app/issues/23) began with a shopper asking why Picksy had no real data. Our CSV importer could update a known demo listing. A new product would have needed a demo identity, image and ratings, which could make a genuine link appear to support invented claims.

We reviewed three H&M India pages and one AJIO page. Their indexed prices had different ages. We kept the direct product links and historical prices in a separate section, with no assumed stock or notifications. The [source log](../retailer-pilot.md) records the evidence and import procedure.

A temporary PostgreSQL database accepted all four rows. Replaying the file inserted zero. We then submitted an older review followed by a conflicting same-day price. The batch failed and the database stayed at four rows. In Chromium, searching for kurta returned exactly the AJIO link at 360 and 1280 pixels.

The remaining dependency is a permitted recurring feed. Until one arrives, the review date stays visible and no retailer price is advertised as current.
