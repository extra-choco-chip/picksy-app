import { alternatives } from "../matching";
import React from "react";
import { History } from "../Cards";
import { ArrowLeft, Share2, Bell, Heart, ExternalLink } from "lucide-react";
import { type Item, products, sizes, money } from "../data";
import { Grid } from "../Cards";
import type { GridActions } from "./types";
import type { Shopper, Patch } from "../useShopper";
type Props = {
  p: Item;
  shopper: Shopper;
  patch: Patch;
  page: string;
  go: (value: string) => void;
  actions: GridActions;
  size: string;
  setSize: (value: string) => void;
  active: Item["offers"][number] | undefined;
  priceKey: string;
  setModal: (value: string) => void;
  setTarget: (value: string) => void;
};
export function ProductDetail({
  p,
  shopper,
  patch,
  page,
  go,
  actions,
  size,
  setSize,
  active,
  priceKey,
  setModal,
  setTarget,
}: Props) {
  const related = alternatives(
    p,
    products.flatMap((item) => {
      const offer = item.offers.find((o) => !size || o.sizes.includes(size));
      return offer ? [{ p: item, offer }] : [];
    }),
  );
  const id = p.id;
  const restock = id + "-" + size;
  const { open, save } = actions;
  const [zoom, setZoom] = React.useState(false);
  return (
    <>
      <button className="back" onClick={() => go(page)}>
        <ArrowLeft /> Back to {page}
      </button>
      <div className="detail">
        <button
          className={"photo " + (zoom ? "zoom" : "")}
          onClick={() => setZoom(!zoom)}
        >
          <img src={"/" + id + ".jpg"} alt={p.name} />
        </button>
        <div>
          <div className="row">
            <b>{p.brand}</b>
            <button aria-label="Share" onClick={() => setModal("Share")}>
              <Share2 />
            </button>
          </div>
          <h1>{p.name}</h1>
          <p>
            ★ {p.rating} · {118 + p.id * 37} reviews · {p.material} · {p.style}
          </p>
          <h2>
            {active
              ? money(active.cost) + " at " + active.store
              : "Sold out in " + size}
          </h2>
          <div className="flex">
            Colour ·{" "}
            {products
              .filter(
                (x) =>
                  x.id === id ||
                  (x.name === p.name &&
                    related.some(
                      (item) =>
                        item.p.id === x.id && item.label === "Similar style",
                    )),
              )
              .map((x) => (
                <button
                  key={x.id}
                  className={x.id === id ? "on pill" : "pill"}
                  onClick={() => open(x.id)}
                >
                  {x.colour}
                  {x.id !== id ? " · similar style" : ""}
                </button>
              ))}
          </div>
          <p>Select size</p>
          <div className="flex">
            {sizes.map((x) => (
              <button
                key={x}
                aria-pressed={size === x}
                className={size === x ? "pill on" : "pill"}
                onClick={() => setSize(x === size ? "" : x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="flex space">
            <button className="primary" onClick={() => save(p.id)}>
              <Heart
                fill={shopper.saved.includes(p.id) ? "currentColor" : "none"}
              />
              {shopper.saved.includes(p.id) ? "Saved" : "Save"}
            </button>
            {active && (
              <button
                className="pill"
                onClick={() => {
                  setTarget(
                    shopper.alerts[priceKey] || String(active.cost - 100),
                  );
                  setModal(
                    size ? "Price alert · " + size : "Price alert · any size",
                  );
                }}
              >
                <Bell />
                {shopper.alerts[priceKey]
                  ? money(+shopper.alerts[priceKey])
                  : "Set target price"}
              </button>
            )}
          </div>
          {!active && (
            <button
              className="primary"
              onClick={() => {
                const alerts = { ...shopper.alerts };
                if (alerts[restock]) delete alerts[restock];
                else alerts[restock] = size;
                patch({ alerts });
              }}
            >
              {shopper.alerts[restock]
                ? "Cancel restock alert"
                : "Notify when " + size + " returns"}
            </button>
          )}
          <h2>
            {p.offers.length > 1
              ? "Same product, different stores"
              : "Where to buy"}
          </h2>
          {p.offers.map((o) => (
            <div className="offer row" key={o.store}>
              <div>
                <b>
                  {o.store} · {money(o.cost)}
                </b>
                <p>
                  {o.sizes.join(" / ")} · {o.days} days · {o.returns}-day
                  returns
                </p>
                <small>
                  Seller · {o.seller} {o.store === shopper.store ? "♥" : ""}
                </small>
              </div>
              {size && !o.sizes.includes(size) ? (
                "Sold out"
              ) : (
                <a
                  aria-label={"Visit " + o.store + " homepage in a new tab"}
                  href={o.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit <ExternalLink size={15} />
                </a>
              )}
            </div>
          ))}
          <small>Sample listings open retailer homepages.</small>
          <History key={p.id} p={p} size={size} />
        </div>
      </div>
      {related.length > 0 && (
        <>
          <h2>More like this</h2>
          <Grid {...actions} items={related} />
        </>
      )}
    </>
  );
}
