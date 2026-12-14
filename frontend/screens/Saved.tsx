import { Wishlist } from "../Wishlist";
import { Tracking } from "../Tracking";
import { toggle } from "../useShopper";
import React from "react";
import { productById, money } from "../data";
import { Grid } from "../Cards";
import type { GridActions, RunSearch } from "./types";
import type { Shopper, Patch } from "../useShopper";
type Props = {
  shopper: Shopper;
  patch: Patch;
  tab: string;
  setTab: (value: string) => void;
  actions: GridActions;
  setSize: (value: string) => void;
  run: RunSearch;
  simulate: () => void;
};
export function Saved({
  shopper,
  patch,
  tab,
  setTab,
  actions,
  setSize,
  run,
  simulate,
}: Props) {
  const tracking = React.useContext(Tracking);
  const { open } = actions;
  return (
    <>
      <h1>Saved</h1>
      <div className="chips flex">
        {["Products", "Wishlist", "Searches", "Alerts", "Updates"].map((x) => (
          <button
            className={x === tab ? "pill on" : "pill"}
            key={x}
            onClick={() => {
              setTab(x);
              if (x === "Updates") patch({ read: true });
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {tab === "Wishlist" ? (
        <Wishlist
          items={shopper.wishlist}
          update={(wishlist) => patch({ wishlist })}
        />
      ) : tab === "Products" ? (
        shopper.saved.length ? (
          <>
            {shopper.saved.some((i) => !productById(i)) && (
              <p>
                Some saved styles are out of stock. They’ll reappear here when
                available.
              </p>
            )}
            <Grid
              {...actions}
              items={shopper.saved.flatMap((i) => {
                const p = productById(i);
                return p ? [{ p }] : [];
              })}
            />
          </>
        ) : (
          <p>Tap a heart to save a style.</p>
        )
      ) : tab === "Searches" ? (
        shopper.queries.length ? (
          shopper.queries.map((x) => {
            const [s, f] = JSON.parse(x);
            return (
              <div className="row offer" key={x}>
                <button onClick={() => run(s, f)}>
                  {s || "All styles"} · {Object.values(f).join(" ")}
                </button>
                <button
                  onClick={() => patch({ queries: toggle(shopper.queries, x) })}
                >
                  Remove
                </button>
              </div>
            );
          })
        ) : (
          <p>Save a search to monitor new matches.</p>
        )
      ) : tab === "Alerts" ? (
        Object.keys(shopper.alerts).length ? (
          Object.entries(shopper.alerts).map(([k, v]) => {
            const i = +k.split("-")[0];
            const item = productById(i);
            return (
              <div className="row offer" key={k}>
                <button
                  disabled={!item}
                  onClick={() => {
                    open(i);
                    setSize(k.split("-")[1] || "");
                  }}
                >
                  {item?.name ?? "Unavailable style"} ·{" "}
                  {k.includes("-") && !k.endsWith("-price")
                    ? "Restock " + v
                    : (k.split("-")[1] || "Any size") + " · Below " + money(+v)}
                </button>
                <button
                  onClick={() => {
                    let alerts = { ...shopper.alerts };
                    delete alerts[k];
                    patch({ alerts });
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })
        ) : (
          <p>Set a target price or select a sold-out size on a product.</p>
        )
      ) : (
        <>
          {tracking.history ? (
            <>
              <p>
                {shopper.notify
                  ? "Checks every minute while open and catches up on return."
                  : "Updates paused in profile"}
              </p>
              <div className="row">
                <small role="status">{tracking.status}</small>
                <button className="pill" onClick={tracking.refresh}>
                  Check now
                </button>
              </div>
              {!shopper.updates.length && (
                <p>No updates yet. Save a search or set an alert on a style.</p>
              )}
            </>
          ) : (
            <button
              className="primary"
              disabled={!shopper.notify}
              onClick={simulate}
            >
              {shopper.notify
                ? "Simulate next update"
                : "Updates paused in profile"}
            </button>
          )}
          {shopper.updates.map((x, i) => (
            <p className="offer" key={i}>
              {x}
            </p>
          ))}
        </>
      )}
    </>
  );
}
