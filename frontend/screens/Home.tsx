import { Retail } from "../Retail";
import { Tracking } from "../Tracking";
import { recommend } from "../intent";
import React from "react";
import { Sparkles, ArrowRight, Bell } from "lucide-react";
import { products, search } from "../data";
import { Grid } from "../Cards";
import type { GridActions, RunSearch } from "./types";
import type { Shopper } from "../useShopper";
type Props = {
  shopper: Shopper;
  actions: GridActions;
  bar: React.ReactNode;
  chip: string;
  setChip: (value: string) => void;
  limit: number;
  setLimit: (n: number) => void;
  run: RunSearch;
  updates: () => void;
};
export function Home({
  shopper,
  actions,
  bar,
  chip,
  setChip,
  limit,
  setLimit,
  run,
  updates,
}: Props) {
  const { history } = React.useContext(Tracking);
  const cats = [
    "For you",
    "Under ₹999",
    "College",
    "Going out",
    "Minimalist",
    "Coquette",
    "Tops",
    "Dresses",
    "Jeans",
    "Kurtis",
  ];
  const picks =
    chip === "For you"
      ? recommend(products, shopper)
      : search(chip, {}, shopper.mode, shopper.weights).sort(
          (a, b) => a.p.id - b.p.id,
        );
  return (
    <>
      <div className="welcome row">
        <h1>
          Hi, {shopper.name || "there"} <Sparkles />
        </h1>
        {bar}
      </div>
      <div className="hero">
        <div>
          <strong>THE WEEKEND EDIT</strong>
          <h1>
            Off-duty <i>chic</i>
          </h1>
          <p>Easy layers, clean lines, effortless looks.</p>
          <button className="primary" onClick={() => run("Minimalist")}>
            Shop the edit <ArrowRight />
          </button>
        </div>
      </div>
      <Retail />
      <h2>Explore the demo catalogue</h2>
      <div className="chips flex">
        {cats.map((x) => (
          <button
            key={x}
            className={chip === x ? "on pill" : "pill"}
            onClick={() => {
              setChip(x);
              setLimit(8);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="row heading">
        <h2>{chip === "For you" ? "Picked for you" : chip}</h2>
        <button onClick={() => run(chip === "For you" ? "" : chip)}>
          View all <ArrowRight size={17} />
        </button>
      </div>
      {!picks.length && <p>No styles available right now.</p>}
      <Grid
        {...actions}
        items={picks.slice(0, limit).map(({ p, offer, reason }) => ({
          p,
          offer,
          reason,
          label:
            chip === "For you" &&
            shopper.size &&
            !offer.sizes.includes(shopper.size)
              ? "Other sizes"
              : history
                ? ""
                : p.id === 0
                  ? "Price drop"
                  : p.id === 2
                    ? "Under ₹999"
                    : p.id === 3
                      ? "Good time to buy"
                      : "",
        }))}
      />
      {picks.length > limit && (
        <button className="pill space" onClick={() => setLimit(picks.length)}>
          Show more
        </button>
      )}
      <button className="back" onClick={updates}>
        <Bell />
        {shopper.updates[0] ?? "View shopping updates"}
      </button>
    </>
  );
}
