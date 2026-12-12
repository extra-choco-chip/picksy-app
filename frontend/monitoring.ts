export type Point = { at: string; prices: Record<string, number> };
export type Timeline = { asOf: string; series: Record<string, Point[]> };
type Cursor = { value: string; at: number; met: boolean };
export type Inbox = {
  watches: Record<string, Cursor>;
  matches: Record<string, number[]>;
  messages: string[];
};
export function emptyInbox(): Inbox {
  return { watches: {}, matches: {}, messages: [] };
}

export function validateHistory(history: Timeline) {
  if (
    !Number.isFinite(Date.parse(history.asOf)) ||
    !history.series ||
    typeof history.series !== "object" ||
    Array.isArray(history.series)
  )
    throw Error("Invalid timeline");
  for (const points of Object.values(history.series)) {
    if (!Array.isArray(points)) throw Error("Invalid series");
    let previous = -Infinity;
    for (const { at, prices } of points) {
      const time = Date.parse(at);
      if (
        !Number.isFinite(time) ||
        time <= previous ||
        typeof prices !== "object" ||
        !prices ||
        Array.isArray(prices) ||
        Object.values(prices).some(
          (price) => !Number.isInteger(price) || price <= 0,
        )
      )
        throw Error("Invalid price history");
      previous = time;
    }
  }
}

export function historyStats(
  history: Timeline,
  id: number,
  size: string,
  days: number,
) {
  const end = Date.parse(history.asOf),
    start = end - days * 86400000;
  const key = size || "any";
  const samples = (history.series[id] ?? []).filter(
    (p) => Date.parse(p.at) >= start && Date.parse(p.at) <= end,
  );
  const prices = samples
    .map((p) => p.prices[key])
    .filter((p) => p !== undefined);
  const current = history.series[id]?.at(-1)?.prices[key];
  const prior = prices.slice(0, current === undefined ? prices.length : -1);
  const average = prior.length
    ? Math.round(prior.reduce((sum, n) => sum + n, 0) / prior.length)
    : null;
  return {
    samples,
    prices,
    current,
    average,
    low: prices.length ? Math.min(...prices) : null,
    difference:
      average === null || current === undefined ? null : current - average,
  };
}

type Subscription = { alerts: Record<string, string>; notify: boolean };
type SearchMatches = Record<string, number[]>;
const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

// A subscription begins at the newest known state. Crossing a threshold
// re-arms only when the condition becomes false again.
export function reconcile(
  previous: Inbox,
  history: Timeline,
  profile: Subscription,
  matches: SearchMatches,
  name: (id: number) => string,
) {
  const watches: Inbox["watches"] = {};
  const events: { at: number; text: string }[] = [];
  for (const [key, value] of Object.entries(profile.alerts)) {
    const [id, size, kind] = key.split("-");
    const restock = !!size && kind !== "price";
    const points = history.series[id] ?? [];
    const prior = previous.watches[key];
    const active = (point: Point) => {
      const cost = point.prices[size || "any"];
      return cost !== undefined && (restock || cost < Number(value));
    };
    const last = points.at(-1);
    if (!last) continue;
    if (prior?.value === value && profile.notify) {
      let met = prior.met;
      for (const point of points) {
        const at = Date.parse(point.at);
        if (at <= prior.at && point !== last) continue;
        const next = active(point);
        if (next && !met) {
          const price = point.prices[size || "any"];
          events.push({
            at,
            text:
              name(+id) +
              " · " +
              (size || "Any size") +
              (restock
                ? " back in stock at "
                : " below " + rupees(+value) + " at ") +
              rupees(price),
          });
        }
        met = next;
      }
    }
    watches[key] = { value, at: Date.parse(last.at), met: active(last) };
  }
  for (const [key, ids] of Object.entries(matches)) {
    const before = previous.matches[key];
    if (before && profile.notify) {
      for (const id of ids)
        if (!before.includes(id))
          events.push({
            at: Date.parse(history.asOf),
            text:
              (JSON.parse(key)[0] || "Saved search") +
              " · New match · " +
              name(id),
          });
    }
  }
  const added = events
    .sort((a, b) => b.at - a.at)
    .map(
      (e) =>
        e.text +
        " · " +
        new Date(e.at).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "short",
        }) +
        " IST",
    );
  return {
    inbox: {
      watches,
      matches,
      messages: [...added, ...previous.messages].slice(0, 100),
    },
    added: added.length,
  };
}
