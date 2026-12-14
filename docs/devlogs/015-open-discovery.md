# 015 · What can we offer without a merchant account?

We put merchant outreach on hold for [issue #27](https://github.com/extra-choco-chip/picksy-app/issues/27). Two stores publish guidance for product discovery. We used their public pages to curate direct links on 14 December 2026.

| Line | Links | Source |
|---|---:|---|
| Jaipur Cloth | 7 | [Brand guide](https://jaipurcloth.com/llms/) and [storefront](https://jaipurcloth.com/) |
| Barara Ethnic | 6 | [HOUSEOFW guide](https://houseofw.com/pages/llms-txt) and [kurtas](https://houseofw.com/collections/ethnic-kurtas-bottom) |
| House of S | 15 | [Dresses](https://houseofw.com/collections/western-women-dresses-jumpsuits) and [tops](https://houseofw.com/collections/western-women-tops-tees) |

The [link list](../../frontend/discovery.json) contains short labels and product destinations. Two labels share the HOUSEOFW store. The 28 links appear alongside four historical listings in Retailer finds. They do not add observations to the price database. Public discovery guidance alone does not establish permission for recurring imports, image reuse or tracking.

## Verification

The search checks every entry before pagination. In Chromium at 360 and 1280 pixels we checked counts for all five filters, found a blush lace dress beyond the initial eight results, and blocked retail.json to confirm all 28 links stayed searchable. Unit tests cover duplicate destinations, allowed paths, mismatched hosts and the absence of price and stock fields.

Store pages can change or disappear. Revisit the product heading and destination before refreshing the list. Keep uncertain items out. The next step for live comparisons is a source that explicitly supports reuse and updates. The merchant CSV option remains available when outreach resumes.
