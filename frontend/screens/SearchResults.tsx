import { modes } from "../data";
import React from "react";
import { SearchFilters } from "../SearchFilters";
import { toggle } from "../useShopper";
import { Bookmark } from "lucide-react";
import {
  products,
  search,
  cleanFilters,
  fields,
  sizes,
  stores,
  type Filters,
} from "../data";
import { Grid } from "../Cards";
import type { GridActions, RunSearch } from "./types";
import type { Shopper, Patch } from "../useShopper";
type Props = {
  shopper: Shopper;
  patch: Patch;
  actions: GridActions;
  bar: React.ReactNode;
  query: string;
  filters: Filters;
  setFilters: (f: Filters) => void;
  photo: string;
  run: RunSearch;
  rank: React.ReactNode;
  custom: React.ReactNode;
};
export function SearchResults({
  shopper,
  patch,
  actions,
  bar,
  query,
  filters,
  setFilters,
  photo,
  run,
  rank,
  custom,
}: Props) {
  const hits = search(query, filters, shopper.mode, shopper.weights);
  const key =
    shopper.queries.find((entry) => {
      const [text, saved] = JSON.parse(entry);
      return (
        text === query &&
        JSON.stringify(cleanFilters(saved)) === JSON.stringify(filters)
      );
    }) ?? JSON.stringify([query, filters]);
  const options: Record<string, string[]> = {
    size: sizes,
    retailer: stores,
    rating: ["4", "4.5", "4.7"],
    ...Object.fromEntries(
      fields.map((k) => [k, [...new Set(products.map((x) => x[k]))]]),
    ),
  };

  return (
    <>
      <h1>Search</h1>
      {bar}
      {photo && (
        <p>
          <img width="60" src={photo} /> Simulated visual results · sample tops
        </p>
      )}
      {!query && (
        <div className="chips flex">
          {[
            "Burgundy fitted top under ₹1,200",
            "Black wide-leg trousers for college",
            "Coquette",
            "Under ₹999",
          ].map((x) => (
            <button key={x} className="pill" onClick={() => run(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <SearchFilters
        filters={filters}
        apply={setFilters}
        options={options}
        count={(f) => search(query, f, shopper.mode, shopper.weights).length}
      >
        {rank}
        <button
          onClick={() => patch({ queries: toggle(shopper.queries, key) })}
        >
          <Bookmark
            fill={shopper.queries.includes(key) ? "currentColor" : "none"}
          />
          {shopper.queries.includes(key) ? "Monitoring" : "Save search"}
        </button>
      </SearchFilters>
      {custom}
      <h2>
        {hits.length} {hits.length === 1 ? "style" : "styles"}{" "}
        {query && "for “" + query + "”"}
      </h2>
      {!hits.length ? (
        Object.keys(filters).length ? (
          <p>Try removing a filter to see more styles.</p>
        ) : (
          <button className="pill" onClick={() => run("")}>
            Clear search
          </button>
        )
      ) : (
        <Grid
          {...actions}
          items={hits.map((r, i) => ({
            ...r,
            label:
              r.match < 100
                ? "Similar style"
                : i === 0
                  ? [
                      "Best overall value",
                      "Lowest price",
                      "Best quality",
                      "Top rated",
                      "Closest match",
                      "Your top pick",
                    ][modes.indexOf(shopper.mode)]
                  : r.p.offers.length > 1
                    ? "Same item · " + r.p.offers.length + " stores"
                    : "",
          }))}
        />
      )}
      {query && hits.length > 0 && hits.length < 5 && (
        <>
          <h2>More like this</h2>
          <Grid
            {...actions}
            items={search("", filters, shopper.mode, shopper.weights)
              .filter(
                (r) =>
                  !hits.some((h) => h.p === r.p) &&
                  (r.p.category === hits[0].p.category ||
                    r.p.style === hits[0].p.style) &&
                  r.offer.cost <=
                    +(
                      query.replaceAll(",", "").match(/under\D*(\d+)/i)?.[1] ||
                      Infinity
                    ),
              )
              .map((r) => ({
                ...r,
                label:
                  r.p.category === hits[0].p.category
                    ? "Similar style"
                    : "Same aesthetic",
              }))}
          />
        </>
      )}
    </>
  );
}
