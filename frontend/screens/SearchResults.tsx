import { alternatives } from "../matching";

import { modes, parseQuery } from "../data";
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
  const intent = parseQuery(query);
  const hits = search(query, filters, shopper.mode, shopper.weights);
  const related =
    query && hits.length > 0 && hits.length < 5
      ? alternatives(
          hits[0].p,
          search(
            "",
            {
              ...filters,
              retailer: filters.retailer || intent.store || "",
              size: filters.size || intent.size || "",
            },
            shopper.mode,
            shopper.weights,
          ).filter(
            (r) =>
              !hits.some((h) => h.p.id === r.p.id) &&
              r.offer.cost <= intent.limit,
          ),
        )
      : [];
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
            "College fest under ₹1,500",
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
      {query && intent.understood && (
        <div className="interpretation">
          {intent.requirements.length > 0 && (
            <p>
              <b>Required</b> {intent.requirements.join(" · ")}
            </p>
          )}
          {intent.preferences.length > 0 && (
            <p>
              <b>Preferred</b> {intent.preferences.join(" · ")}
            </p>
          )}
        </div>
      )}
      <h2 aria-live="polite">
        {hits.length} {hits.length === 1 ? "style" : "styles"}{" "}
        {query && query.length < 40 && "for “" + query + "”"}
      </h2>
      {!hits.length ? (
        !intent.understood ? (
          <p>
            Try a category, colour or occasion, like “maroon top for a party”.
          </p>
        ) : Object.keys(filters).length ? (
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
              i === 0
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
      {related.length > 0 && (
        <>
          <h2>More like this</h2>
          <Grid {...actions} items={related} />
        </>
      )}
    </>
  );
}
