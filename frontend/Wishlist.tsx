import { Screenshot } from "./Screenshot";
import React, { useState } from "react";
import {
  wishKey,
  blankWish,
  saveWish,
  comparePrices,
  type Wish,
} from "./wishlist";
import { money } from "./data";
export function Wishlist({
  items,
  update,
}: {
  items: Wish[];
  update: (items: Wish[]) => void;
}) {
  const [scan, setScan] = useState(0);
  const [draft, setDraft] = useState(blankWish);
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [sorted, setSorted] = useState(false);
  const field = React.useRef<HTMLInputElement>(null);
  function reset() {
    setScan((n) => n + 1);
    setEditing("");
    setDraft(blankWish);
    setError("");
  }
  return (
    <section className="wishlist">
      <h2>Universal wishlist</h2>
      <p>
        Import a screenshot or paste a public product link. Saved details stay
        in this browser. Prices won’t refresh automatically.
      </p>
      <form
        className="wishForm"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            update(saveWish(items, draft, editing));
            reset();
          } catch (err) {
            setError(
              err instanceof TypeError
                ? "Enter a complete HTTPS product link."
                : (err as Error).message,
            );
          }
        }}
      >
        {!editing && (
          <Screenshot
            key={scan}
            apply={(patch) => setDraft((old) => ({ ...old, ...patch }))}
          />
        )}
        <label>
          Product link (optional)
          <input
            ref={field}
            type="url"
            placeholder="https://"
            maxLength={4096}
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
          />
        </label>
        <label>
          Item name
          <input
            maxLength={120}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        <label>
          Brand or store
          <input
            maxLength={64}
            value={draft.brand ?? ""}
            onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
          />
        </label>
        <div className="wishPair">
          <label>
            Price (₹)
            <input
              inputMode="decimal"
              value={draft.price}
              onChange={(e) => setDraft({ ...draft, price: e.target.value })}
            />
          </label>
          <label>
            Size
            <input
              maxLength={32}
              value={draft.size}
              onChange={(e) => setDraft({ ...draft, size: e.target.value })}
            />
          </label>
        </div>
        <label>
          Notes
          <input
            maxLength={500}
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="flex">
          <button className="primary">
            {editing ? "Save changes" : draft.url ? "Save link" : "Save item"}
          </button>
          {editing && (
            <button type="button" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="row space">
        <h3 aria-live="polite">
          {items.length} saved {items.length === 1 ? "item" : "items"}
        </h3>
        {items.length > 1 && (
          <button
            className={"pill" + (sorted ? " on" : "")}
            aria-pressed={sorted}
            onClick={() => setSorted(!sorted)}
          >
            Lowest price first
          </button>
        )}
      </div>
      <div className="wishGrid">
        {(sorted ? comparePrices(items) : items).map((w) => (
          <article key={wishKey(w)}>
            <small>
              {w.brand} {w.url && new URL(w.url).hostname}
            </small>
            <h3>
              {w.url ? (
                <a href={w.url} target="_blank" rel="noreferrer">
                  {w.title || "Open product"} ↗
                </a>
              ) : (
                w.title
              )}
            </h3>
            <b>{w.price ? money(Number(w.price)) : "Price unknown"}</b>
            {w.size && " · Size " + w.size}
            {w.notes && <p>{w.notes}</p>}
            <div className="flex space">
              <button
                className="pill"
                onClick={() => {
                  setEditing(wishKey(w));
                  setDraft(w);
                  setError("");
                  field.current?.focus();
                }}
              >
                Edit
              </button>
              <button
                onClick={() => {
                  update(items.filter((i) => wishKey(i) !== wishKey(w)));
                  if (editing === wishKey(w)) reset();
                  else setError("");
                }}
              >
                {w.url ? "Remove link" : "Remove item"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
