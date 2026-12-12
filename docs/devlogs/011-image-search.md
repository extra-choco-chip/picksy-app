# 011 · From sample tops to visual search

The old camera button showed tops even if you chose a picture of trousers. [Issue #19](https://github.com/extra-choco-chip/picksy-app/issues/19) gave us a simple first test. If we show Picksy a catalogue photo, can it find the product again?

## What happens after you choose a photo

Choose the camera beside Search and select a JPG, PNG or WebP up to 10 MB. For best results, crop around one garment first. Use Filters to narrow the results by category, size, retailer or price. Remove photo keeps those filters.

The [picker](../../frontend/PhotoPicker.tsx) creates a small preview in memory and compares the photo with the catalogue thumbnails. Only catalogue features are cached for reuse. The photo stays in the browser and disappears on reload. You can save an individual product. Photo searches themselves are temporary.

The [ranking function](../../frontend/visual.ts) works on 32 × 32 pixels. It compares a four-by-four grid of average colours (50%), a 64-bin colour distribution (35%) and neighbouring pixel differences (15%). The last two give more weight to the centre. These are initial design choices. Filters exclude ineligible offers before visual ranking, so a close match cannot override a budget.

## What we tested

In Chromium at a viewport width of 390 pixels, we selected each of the 16 numbered JPEGs in frontend/public. All 16 ranked their own product first. We repeated the test with copies scaled to fit 140 × 180 pixels and saved at JPEG quality 70. All 16 still ranked first.

A corrupted JPEG produced a retry message. A ₹1 budget removed all results and clearing the filter restored the original top match. The browser made only GET requests during the walkthrough. Run `npm test` from frontend for the feature and ranking unit tests.

## What we still need to learn

These checks measure retrieval of familiar photos. A different model, pose, background or light can change the result. The algorithm cannot identify a brand or separate a garment from the scene. A useful next experiment is to collect independent, permissioned outfit photos and count how often a shopper finds a relevant option among the first three results.
