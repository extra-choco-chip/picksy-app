import { useState } from "react";
import { modes, initial, type Filters } from "./data";
export const toggle = <T>(a: T[], x: T) =>
  a.includes(x) ? a.filter((y) => y !== x) : [x, ...a];
const defaults = {
  name: "there",
  saved: [1, 7],
  queries: [] as string[],
  alerts: {} as Filters,
  mode: modes[0],
  weights: initial,
  size: "",
  store: "",
  budget: "",
  notify: true,
  updates: [
    "Embroidered short kurti · M back in stock",
    "High-rise wide-leg jeans · Price dropped to ₹2,299",
  ],
  read: false,
};

export type Shopper = typeof defaults;
export type Patch = (changes: Partial<Shopper>) => void;
export function useShopper() {
  const [shopper, setShopper] = useState<Shopper>(() => {
    try {
      return {
        ...defaults,
        ...JSON.parse(localStorage.getItem("picksy") || "{}"),
      };
    } catch {
      return defaults;
    }
  });
  function patch(changes: Partial<Shopper>) {
    const next = { ...shopper, ...changes };
    setShopper(next);
    localStorage.setItem("picksy", JSON.stringify(next));
  }
  return { shopper, patch };
}
