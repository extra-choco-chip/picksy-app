# 003 · Keep the search when clearing filters

12 December 2026 · [Issue #2](https://github.com/extra-choco-chip/picksy-app/issues/2)

A shopper who searches for tops and then selects Burgundy should be able to remove the colour without typing the search again. The previous empty state cleared the entire search.

## Decision

Keep edits inside the filter dialog until the shopper applies them. Reset clears the draft. Closing discards it. Each applied filter can be removed separately, and Clear all preserves the original query. Normalising the filter order keeps equivalent saved searches together.

## Browser checks

In 360 and 390 pixel frames, searching for Tops showed four products. Applying a ₹1,000 budget and Burgundy narrowed the results to one. Reset followed by Close preserved both filters. Removing Burgundy and clearing the budget restored all four tops without horizontal page overflow.

## Next question

How should shoppers distinguish constraints typed into a query from those added in the filter dialog? This version leaves typed constraints intact.
