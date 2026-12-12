import React from "react";
import { loadSnapshot } from "./catalogue";
import { products, money } from "./data";
import { historyStats, type Timeline } from "./monitoring";

const knownProducts = products.slice();
export const productNames = new Map(knownProducts.map((p) => [p.id, p.name]));
export const Tracking = React.createContext<{
  history?: Timeline;
  refresh: () => void;
  status: string;
}>({ refresh: () => {}, status: "" });

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = React.useState<{ history?: Timeline }>();
  const [status, setStatus] = React.useState("Loading styles…");
  const pending = React.useRef(false);
  const refresh = React.useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setStatus("Checking for updates…");
    try {
      const next = await loadSnapshot(knownProducts);
      products.splice(0, products.length, ...next.items);
      setSnapshot(next);
      setStatus(
        "Checked at " +
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
      );
    } catch {
      setStatus("Couldn’t refresh. Try again.");
    } finally {
      pending.current = false;
    }
  }, []);
  React.useEffect(() => {
    void refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);
  if (!snapshot)
    return (
      <main className="wrap" role="status">
        <p>{status}</p>
        {status.includes("again") && (
          <button className="primary" onClick={refresh}>
            Try again
          </button>
        )}
      </main>
    );
  return (
    <Tracking.Provider value={{ history: snapshot.history, status, refresh }}>
      {children}
    </Tracking.Provider>
  );
}

export function RecordedHistory({
  history,
  id,
  size,
  days,
}: {
  history: Timeline;
  id: number;
  size: string;
  days: number;
}) {
  const { samples, prices, current, average, low, difference } = historyStats(
    history,
    id,
    size,
    days,
  );
  const key = size || "any";
  const range = prices.length
    ? Math.max(1, Math.max(...prices) - Math.min(...prices))
    : 1;
  const start = Date.parse(samples[0]?.at ?? history.asOf),
    duration = Math.max(
      1,
      Date.parse(samples.at(-1)?.at ?? history.asOf) - start,
    );
  const coords = samples.map((p) =>
    p.prices[key] === undefined
      ? null
      : {
          x: 6 + ((Date.parse(p.at) - start) / duration) * 348,
          y: 70 - ((p.prices[key] - (low ?? 0)) / range) * 60,
        },
  );
  return (
    <>
      <small>
        {size ? "Size " + size : "Any size"} · Lowest available price across
        stores · {prices.length} recorded{" "}
        {prices.length === 1 ? "price" : "prices"}
      </small>
      {prices.length > 1 && (
        <svg
          viewBox="0 0 360 80"
          width="100%"
          role="img"
          aria-label={prices.map(money).join(", ")}
        >
          {coords.map((point, i) => {
            const prev = coords[i - 1];
            return (
              point && (
                <g key={i}>
                  {prev && (
                    <line
                      x1={prev.x}
                      y1={prev.y}
                      x2={point.x}
                      y2={point.y}
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  )}
                  <circle cx={point.x} cy={point.y} r="3" fill="currentColor" />
                </g>
              )
            );
          })}
        </svg>
      )}
      <div className="row space">
        <small>Low {low === null ? "—" : money(low)}</small>
        <small>Prior average {average === null ? "—" : money(average)}</small>
        <b>{current === undefined ? "Sold out" : "Now " + money(current)}</b>
      </div>
      {current === undefined ? (
        <p>Set a restock alert for this size.</p>
      ) : difference === null ? (
        <p>
          Waiting for more price observations before recommending when to buy.
        </p>
      ) : (
        <p>
          <b>
            {difference < 0
              ? "Good time to buy"
              : difference > 0
                ? "Consider waiting"
                : "At the previous average"}
          </b>
          {difference !== 0 &&
            " · " +
              money(Math.abs(difference)) +
              (difference < 0 ? " below" : " above") +
              " the average of earlier observations in the last " +
              days +
              " days."}
        </p>
      )}
      {!!samples.length && (
        <details>
          <summary>View observations</summary>
          {samples
            .slice()
            .reverse()
            .map((p) => (
              <p key={p.at}>
                {new Date(p.at).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}{" "}
                IST · {p.prices[key] ? money(p.prices[key]) : "Sold out"}
              </p>
            ))}
        </details>
      )}
    </>
  );
}
