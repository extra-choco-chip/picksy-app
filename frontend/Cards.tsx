import React from "react";
import { Heart, TrendingDown } from "lucide-react";
import { money, type Item } from "./data";
export function Grid({
  items,
  open,
  save,
  saved,
}: {
  items: { p: Item; offer?: Item["offers"][number]; label?: string }[];
  open: (i: number) => void;
  save: (i: number) => void;
  saved: number[];
}) {
  return (
    <div className="grid">
      {items.map(({ p, offer = p.offers[0], label }) => (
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
export function History({ p }: { p: Item }) {
  const [days, D] = React.useState(60);
  const values = [200, 100, 250, -50, 150, 200, 50, 150, 50, 100, 0, 0]
    .slice(-days / 7.5)
    .map((v) => p.price + (p.id % 3 === 1 ? -v : v));
  const avg = Math.round(values.reduce((a, b) => a + b) / values.length),
    low = Math.min(...values);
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
                (i * 360) / (values.length - 1) + "," + (75 - (v - low) * 0.22),
            )
            .join(" ")}
        />
      </svg>
      <div className="row">
        <small>Low {money(low)}</small>
        <small>Average {money(avg)}</small>
        <b>Now {money(p.price)}</b>
      </div>
      <p>
        {avg > p.price ? "Good time to buy" : "Consider waiting"} ·{" "}
        {money(Math.abs(avg - p.price))} {avg > p.price ? "below" : "above"} the{" "}
        {days}-day average across stores.
      </p>
    </section>
  );
}
