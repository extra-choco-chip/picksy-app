# 010 · When should Picksy alert me?

[Issue #17](https://github.com/extra-choco-chip/picksy-app/issues/17) started with a problem in the demo. A shopper could press a button to simulate a deal, but importing a cheaper offer never told them anything.

The tricky part was size. An XS offer can make a product look cheap while M still costs more. We now reconstruct each store’s latest stock at every observation time and take the cheapest available offer separately for each size. Simultaneous changes count as one point.

We also needed to distinguish a deal from a repeated refresh. Each watch remembers its last observation and whether the condition was already true. Opening an alert starts quietly. Leaving the target range and crossing back into it can trigger another update.

## What we verified

In a fresh database, M fell from ₹949 to ₹849 and triggered one alert below ₹900. A second import added XL and produced one restock update. Replaying that import produced zero new messages. [Reproduce the experiment](../price-monitoring.md).

The browser performs the checks. A future service could deliver alerts while the app is closed. The next planned prototype milestone is image search.
