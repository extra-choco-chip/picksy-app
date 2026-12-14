import React from "react";
import { select } from "../Ranking";
import { ArrowLeft } from "lucide-react";
import { sizes, stores } from "../data";
import type { RunSearch } from "./types";
import type { Shopper, Patch } from "../useShopper";
type Props = {
  temporary: boolean;
  shopper: Shopper;
  patch: Patch;
  rank: React.ReactNode;
  custom: React.ReactNode;
  go: (value: string) => void;
  run: RunSearch;
};
export function Profile({
  temporary,
  shopper,
  patch,
  rank,
  custom,
  go,
  run,
}: Props) {
  return (
    <div className="profile">
      <button className="back" onClick={() => go("Home")}>
        <ArrowLeft /> Home
      </button>
      <h1>Your profile</h1>
      <label>
        Display name
        <input
          maxLength={24}
          value={shopper.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </label>
      {select("Preferred size", shopper.size, sizes, (size) => patch({ size }))}
      {select("Preferred retailer", shopper.store, stores, (store) =>
        patch({ store }),
      )}
      <label>
        Preferred budget (₹)
        <input
          type="number"
          min="1"
          value={shopper.budget}
          onChange={(e) => patch({ budget: e.target.value })}
        />
      </label>
      {rank}
      {custom}
      <label>
        <input
          type="checkbox"
          checked={shopper.notify}
          onChange={() => patch({ notify: !shopper.notify })}
        />{" "}
        In-app notifications
      </label>
      <button
        className="primary"
        onClick={() =>
          run("", {
            budget: shopper.budget,
            size: shopper.size,
            retailer: shopper.store,
          })
        }
      >
        Shop my preferences
      </button>
      {!temporary && (
        <p>
          Picksy saves your preferences, favourites, searches and alerts in this
          browser. Clear site data to remove them. Search photos stay in memory
          until you leave the search or reload.
        </p>
      )}
    </div>
  );
}
