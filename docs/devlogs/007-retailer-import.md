# 007 · The difference between missing and sold out

12 December 2026 · [Issue #11](https://github.com/extra-choco-chip/picksy-app/issues/11)

A partial merchant export might omit a garment just because its price stayed the same. Treating absence as a stock change would remove valid offers. The importer updates only listed SKUs and requires an explicit empty size set for a sell-out.

## Experiment

On a fresh PostgreSQL database, the API returned ₹949 for the trousers and three offers for the kurti. Previewing the two synthetic rows preserved both values. A conflicting timestamp on the second processed listing rolled back the entire batch. A valid commit returned ₹849 and two offers. Replaying the file added zero observations.

## Boundary

We tested the path from local CSV through Go and PostgreSQL to the catalogue API. The retailer names belong to the demo. No live retailer data was acquired. See the [source assessment and import guide](../retailer-import.md).

Next, review a merchant-approved sample and map its variant identifiers. Keep uncertain matches out of the import until reviewed.
