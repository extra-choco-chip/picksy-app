import { restoreWishes, type Wish } from "./wishlist";
import { Tracking, productNames } from "./Tracking";
import { reconcile, emptyInbox } from "./monitoring";
import { useContext, useEffect } from "react";
import { search } from "./data";
import { useState } from "react";
import { modes, initial, type Filters } from "./data";
export const toggle = <T>(a: T[], x: T) =>
  a.includes(x) ? a.filter((y) => y !== x) : [x, ...a];
const defaults = {
  wishlist: [] as Wish[],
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
  inbox: emptyInbox(),
};

export type Shopper = typeof defaults;
export type Patch = (changes: Partial<Shopper>) => void;
export function useShopper() {
  const [temporary, setTemporary] = useState(false);
  const [shopper, setShopper] = useState<Shopper>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("picksy") || "{}");
      return {
        ...defaults,
        ...saved,
        wishlist: restoreWishes(saved?.wishlist),
      };
    } catch {
      return defaults;
    }
  });
  const { history } = useContext(Tracking);
  useEffect(() => {
    if (!history) return;
    const matches = Object.fromEntries(
      shopper.queries.map((key) => {
        const [q, f] = JSON.parse(key);
        return [
          key,
          search(q, f, shopper.mode, shopper.weights).map((r) => r.p.id),
        ];
      }),
    );
    const { inbox, added } = reconcile(
      shopper.inbox,
      history,
      shopper,
      matches,
      (id) => productNames.get(id) ?? "Saved style",
    );
    if (JSON.stringify(inbox) !== JSON.stringify(shopper.inbox))
      patch({ inbox, ...(added ? { read: false } : {}) });
  }, [history, shopper.alerts, shopper.queries, shopper.notify]);
  function patch(changes: Partial<Shopper>) {
    const next = { ...shopper, ...changes };
    setShopper(next);
    try {
      localStorage.setItem("picksy", JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return {
    temporary,
    shopper: history
      ? {
          ...shopper,
          updates: shopper.inbox.messages,
          read: !shopper.inbox.messages.length || shopper.read,
        }
      : shopper,
    patch,
  };
}
