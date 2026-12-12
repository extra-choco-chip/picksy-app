# 004 · Separating the shopping screens

12 December 2026 · [Issue #6](https://github.com/extra-choco-chip/picksy-app/issues/6)

The first prototype put every screen in one 876-line file. Changing a search control meant editing the same file that handled restock alerts and profile preferences.

## Where changes belong

- Each screen in [screens](../../frontend/screens) owns its layout. Home and Search use the same search bar. Product details own image zoom, which resets on a product change.
- [useShopper](../../frontend/useShopper.ts) reads and writes the existing picksy storage entry. Missing preferences receive defaults.
- [main.tsx](../../frontend/main.tsx) coordinates navigation, shared state, notifications and dialogs.
- [data.ts](../../frontend/data.ts) still supplies local products and ranking. Before introducing the Go API, define how product IDs, offer prices and size availability cross that boundary.

## Verification

All six regression tests passed along with TypeScript and a production build. In the preview, a burgundy top in XS cost ₹1,049. A new ₹949 XS alert survived reload alongside the existing ₹799 all-size alert. Opening the XS alert restored the right offer. Profile preferences also led back to working filters.
