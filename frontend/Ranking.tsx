import React from "react";
import { initial, modes, factors } from "./data";
import type { Shopper, Patch } from "./useShopper";
export function select(
  k: string,
  v: string,
  list: string[],
  change: (s: string) => void,
  any = true,
) {
  return (
    <label key={k}>
      {k}
      <select value={v || ""} onChange={(e) => change(e.target.value)}>
        {any && <option value="">Any</option>}
        {list.map((x) => (
          <option key={x} value={x}>
            {x}
            {k === "rating" ? "+" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
export function useRanking(shopper: Shopper, patch: Patch) {
  const rank = select(
    "Sort by",
    shopper.mode,
    modes,
    (mode) => patch({ mode }),
    false,
  );
  const custom = shopper.mode === "Custom" && (
    <section>
      {factors.map((x, i) => (
        <label key={x}>
          {x} · {shopper.weights[i]}
          <input
            type="range"
            value={shopper.weights[i]}
            onChange={(e) =>
              patch({
                weights: shopper.weights.map((v, j) =>
                  j === i ? +e.target.value : v,
                ),
              })
            }
          />
        </label>
      ))}
      <button onClick={() => patch({ weights: initial })}>Reset weights</button>
    </section>
  );
  return { rank, custom };
}
