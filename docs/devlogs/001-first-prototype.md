# 001 · Can I get this top in my size?

12 December 2026 · v0.1.0

The first design question came from a student shopping for a weekend outfit. She finds a burgundy top, sees three stores selling it and wants the cheapest one that actually has her size.

## Why offers belong to a garment

In the sample catalogue, Myntra lists the top for ₹899 and AJIO for ₹1,049. Only the second offer has XS among those two. With a ₹1,000 budget and size XS, neither qualifies. Checking budget and size independently across stores would produce a false match.

Picksy checks both constraints on each offer before ranking garments. The black square-neck top is a separate garment and appears as a similar style. The prototype uses manually grouped offers. Automated identity matching remains open.

## How ranking works

Balanced assigns 30% to value, 25% to reviews, 20% to quality, 15% to style and 10% to delivery and returns. The quality scores are illustrative. A regression test checks the XS example across every ranking mode.

## What was tested

The original browser walkthrough covered search, selecting M, comparing offers, saving a search and triggering a simulated alert. All 16 product images loaded. The home layout was reviewed at 390 pixels. The repository import added three automated search tests, a TypeScript check and a production build check.

## Provenance and next question

The prototype was developed with ChatGPT and Codex before this GitHub import. The baseline captures that work in one commit. The repository copy omits hosting metadata and the personalised demo name.

Next, test whether shoppers understand that a price-history recommendation can reflect a cheaper offer unavailable in their selected size.
