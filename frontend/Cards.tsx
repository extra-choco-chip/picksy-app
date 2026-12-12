import { Tracking, RecordedHistory } from "./Tracking";
import React from "react";
import { Heart, TrendingDown } from "lucide-react";
import { money, guidance, type Item } from "./data";
export function Grid({
  items,
  open,
  save,
  saved,
}: {
  items: {
    p: Item;
    offer?: Item["offers"][number];
    label?: string;
    reason?: string;
  }[];
  open: (i: number) => void;
  save: (i: number) => void;
  saved: number[];
}) {
  return (
    <div className="grid">
      {items.map(({ p, offer = p.offers[0], label, reason }) => (
        <article key={p.id}>
          <button className="card" onClick={() => open(p.id)}>
            <img src={"/" + p.id + ".jpg"} alt={p.colour + " " + p.name} />
            {label && (
              <small className="tag">
                {label === "Price drop" && <TrendingDown size={15} />}
                {label}
              </small>
            )}
            <div className="row">
              <b>{p.brand}</b>
              <small>★ {p.rating}</small>
            </div>
            {p.name}
            <div>
              <b>{money(offer.cost)}</b> · {offer.store}
            </div>
            <small>
              {p.offers.length > 1
                ? p.offers.length + " stores · Compare prices"
                : p.material}
            </small>
          </button>
          {reason && (
            <details className="whyMatch">
              <summary>Why this pick?</summary>
              <p>{reason}</p>
            </details>
          )}
          <button
            className="heart"
            aria-label={"Save " + p.name}
            aria-pressed={saved.includes(p.id)}
            onClick={() => save(p.id)}
          >
            <Heart fill={saved.includes(p.id) ? "currentColor" : "none"} />
          </button>
        </article>
      ))}
    </div>
  );
}
export function History({ p, size }: { p: Item; size: string }) {
  const { history } = React.useContext(Tracking);
  const [days, D] = React.useState(60);
  const { values, avg, low, current, difference } = guidance(p, size, days);
  return (
    <section>
      <div className="row">
        <h2>Price history</h2>
        <select
          aria-label="History period"
          value={days}
          onChange={(e) => D(+e.target.value)}
        >
          {[30, 60, 90].map((d) => (
            <option key={d} value={d}>
              {d} days
            </option>
          ))}
        </select>
      </div>
      {history ? (
        <RecordedHistory history={history} id={p.id} size={size} days={days} />
      ) : (
        <>
          <small>Simulated prices across all sizes and stores</small>
          <svg
            viewBox="0 0 360 78"
            width="100%"
            role="img"
            aria-label={values.map(money).join(", ")}
          >
            <polyline
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              points={values
                .map(
                  (v, i) =>
                    (i * 360) / (values.length - 1) +
                    "," +
                    (75 - (v - low) * 0.22),
                )
                .join(" ")}
            />
          </svg>
          <div className="row">
            <small>Low {money(low)}</small>
            <small>Average {money(avg)}</small>
            <small>Any size {money(p.price)}</small>
          </div>
          {difference === null || current === undefined ? (
            <p>
              Size {size} is sold out. Set a restock alert to hear when it
              returns.
            </p>
          ) : (
            <p>
              <b>
                {difference < 0
                  ? "Good time to buy"
                  : difference > 0
                    ? "Consider waiting"
                    : "At the average price"}
              </b>
              <br />
              {size ? "Size " + size : "The lowest offer"} costs{" "}
              {money(current)},{" "}
              {difference === 0
                ? "equal to"
                : money(Math.abs(difference)) +
                  (difference < 0 ? " below" : " above")}{" "}
              the {days}-day average across all sizes.
            </p>
          )}
        </>
      )}
    </section>
  );
}
