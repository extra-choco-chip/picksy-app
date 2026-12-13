# 012 · Can a shopper get back to their results?

For [issue #21](https://github.com/extra-choco-chip/picksy-app/issues/21) we followed a shopper looking for a burgundy top, comparing XS prices and saving a target of ₹800.

Three things broke in Chromium. Browser Back left the app because opening a product overwrote the results entry. Escape left the photo picker open. Blocking writes to browser storage caused a save error.

Product details now create a browser history entry. The results remain in memory during the visit. Native dialogs handle keyboard navigation and return focus to the trigger. If saving fails, Picksy keeps changes in the tab and explains that reloading will lose them.

The [browser test](../../frontend/tests/shopping.py) runs the same journey at two widths with storage writes enabled and blocked. All four runs passed. We also repeated the image-search and PostgreSQL checks.

The next review needs real devices and assistive technology. See the [release checklist](../release-review.md) for the remaining decisions.
