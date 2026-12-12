/// <reference types="vite/client" />
import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Search,
  Heart,
  Camera,
  Bell,
  ArrowRight,
  ArrowLeft,
  Share2,
  SlidersHorizontal,
  X,
  Sparkles,
  ExternalLink,
  Bookmark,
} from "lucide-react";
import {
  products,
  fields,
  stores,
  sizes,
  search,
  modes,
  initial,
  money,
  factors,
  type Filters,
} from "./data";
import { bestOffer } from "./data";
import { Grid, History } from "./Cards";
import "./style.css";
const toggle = <T,>(a: T[], x: T) =>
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
function App() {
  const [u, U] = state<typeof defaults>(
    () => JSON.parse(localStorage.picksy || "null") || defaults,
  );
  function patch(a: Partial<typeof defaults>) {
    const next = { ...u, ...a };
    U(next);
    localStorage.picksy = JSON.stringify(next);
  }
  const [page, P] = state("Home"),
    [id, I] = state<number | null>(() =>
      products[+location.hash.slice(1)] && location.hash
        ? +location.hash.slice(1)
        : null,
    ),
    [q, Q] = state(""),
    [draft, T] = state(""),
    [filters, F] = state<Filters>({}),
    [modal, M] = state(""),
    [chip, C] = state("For you"),
    [size, S] = state(""),
    [target, A] = state(""),
    [photo, H] = state(""),
    [tab, B] = state("Products"),
    [zoom, Z] = state(false),
    [limit, L] = state(8);
  const p = id === null ? null : products[id];
  function top() {
    window.scrollTo(0, 0);
    M("");
    Z(false);
  }
  function go(dest: string) {
    P(dest);
    I(null);
    history.replaceState(null, "", location.pathname);
    top();
  }
  function run(s: string, f: Filters = {}, img = "") {
    go("Search");
    Q(s);
    T(s);
    F(f);
    H(img);
  }
  function open(i: number) {
    I(i);
    S(filters.size || u.size);
    top();
    history.replaceState(null, "", "#" + i);
  }
  function save(i: number) {
    patch({ saved: toggle(u.saved, i) });
  }
  const actions = { saved: u.saved, save, open };
  const hits = search(q, filters, u.mode, u.weights);
  const key = JSON.stringify([q, filters]);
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
      ? [...products].sort(
          (a, b) =>
            Number(b.offers.some((o) => o.store === u.store)) -
            Number(a.offers.some((o) => o.store === u.store)),
        )
      : products.filter((x) =>
          search(chip, {}, u.mode, u.weights).some((y) => y.p === x),
        );
  const options: Record<string, string[]> = {
    size: sizes,
    retailer: stores,
    rating: ["4", "4.5", "4.7"],
    ...Object.fromEntries(
      fields.map((k) => [k, [...new Set(products.map((x) => x[k]))]]),
    ),
  };
  function select(
    k: string,
    v: string,
    list: string[],
    change: (s: string) => void,
    any = true,
  ) {
    return (
      <label key={k}>
        {k}
        <select value={v || ""} onChange={(e) => change(e.target.value)}>
          {any && <option value="">Any</option>}
          {list.map((x) => (
            <option key={x} value={x}>
              {x}
              {k === "rating" ? "+" : ""}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const rank = select(
    "Sort by",
    u.mode,
    modes,
    (mode) => patch({ mode }),
    false,
  );
  const custom = u.mode === "Custom" && (
    <section>
      {factors.map((x, i) => (
        <label key={x}>
          {x} · {u.weights[i]}
          <input
            type="range"
            value={u.weights[i]}
            onChange={(e) =>
              patch({
                weights: u.weights.map((v, j) =>
                  j === i ? +e.target.value : v,
                ),
              })
            }
          />
        </label>
      ))}
      <button onClick={() => patch({ weights: initial })}>Reset weights</button>
    </section>
  );
  const bar = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(draft);
      }}
    >
      <button aria-label="Search">
        <Search />
      </button>
      <input
        type="search"
        list="ideas"
        placeholder="Search for styles, brands or a look..."
        value={draft}
        onChange={(e) => T(e.target.value)}
      />
      <datalist id="ideas">
        {[
          "Burgundy square neck top under ₹1,200",
          "Black wide-leg trousers for college",
          ...products.map((x) => x.colour + " " + x.name),
        ].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <button
        type="button"
        aria-label="Image search"
        onClick={() => M("Image search")}
      >
        <Camera />
      </button>
    </form>
  );
  function updates() {
    B("Updates");
    go("Saved");
    patch({ read: true });
  }
  function simulate() {
    const messages = Object.entries(u.alerts).map(
      ([k, v]) =>
        products[+k.split("-")[0]].name +
        " · " +
        (k.includes("-") && !k.endsWith("-price")
          ? v + " back in stock"
          : (k.split("-")[1] || "Any size") +
            " · Price dropped to " +
            money(+v - 1)),
    );
    u.queries.forEach((x) => {
      const [s, f] = JSON.parse(x),
        r = search(s, f, u.mode, u.weights)[0];
      if (r)
        messages.push(
          (s || "Saved search") +
            " · New match from " +
            r.offer.store +
            " at " +
            money(r.offer.cost),
        );
    });
    patch({
      updates: [
        ...(messages.length ? messages : ["New weekend edit available"]),
        ...u.updates,
      ],
      read: false,
    });
  }
  const active = p && bestOffer(p, size);
  const priceKey = size ? id + "-" + size + "-price" : String(id);
  const restock = id + "-" + size;
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="logo" onClick={() => go("Home")}>
            picksy<sup>✦</sup>
          </button>
          <nav>
            {[House, Search, Heart].map((Icon, i) => {
              const x = ["Home", "Search", "Saved"][i];
              return (
                <button
                  key={x}
                  className={x === page ? "on" : ""}
                  onClick={() => {
                    B("Products");
                    go(x);
                  }}
                >
                  <Icon />
                  {x}
                </button>
              );
            })}
          </nav>
          <div className="flex">
            <button
              aria-label="Updates"
              className={!u.read && u.notify ? "dot" : ""}
              onClick={updates}
            >
              <Bell />
            </button>
            <button
              className="avatar"
              aria-label="Profile"
              onClick={() => go("Profile")}
            >
              {(u.name || "I")[0]}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {p ? (
          <>
            <button className="back" onClick={() => go(page)}>
              <ArrowLeft /> Back to {page}
            </button>
            <div className="detail">
              <button
                className={"photo " + (zoom ? "zoom" : "")}
                onClick={() => Z(!zoom)}
              >
                <img src={"/" + id + ".jpg"} alt={p.name} />
              </button>
              <div>
                <div className="row">
                  <b>{p.brand}</b>
                  <button aria-label="Share" onClick={() => M("Share")}>
                    <Share2 />
                  </button>
                </div>
                <h1>{p.name}</h1>
                <p>
                  ★ {p.rating} · {118 + p.id * 37} reviews · {p.material} ·{" "}
                  {p.style}
                </p>
                <h2>
                  {active
                    ? money(active.cost) + " at " + active.store
                    : "Sold out in " + size}
                </h2>
                <div className="flex">
                  Colour ·{" "}
                  {products
                    .filter((x) => x.id === id || x.name === p.name)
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
                      className={size === x ? "pill on" : "pill"}
                      onClick={() => S(x === size ? "" : x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <div className="flex space">
                  <button className="primary" onClick={() => save(p.id)}>
                    <Heart
                      fill={u.saved.includes(p.id) ? "currentColor" : "none"}
                    />
                    {u.saved.includes(p.id) ? "Saved" : "Save"}
                  </button>
                  {active && (
                    <button
                      className="pill"
                      onClick={() => {
                        A(u.alerts[priceKey] || String(active.cost - 100));
                        M(
                          size
                            ? "Price alert · " + size
                            : "Price alert · any size",
                        );
                      }}
                    >
                      <Bell />
                      {u.alerts[priceKey]
                        ? money(+u.alerts[priceKey])
                        : "Set target price"}
                    </button>
                  )}
                </div>
                {!active && (
                  <button
                    className="primary"
                    onClick={() => {
                      const alerts = { ...u.alerts };
                      if (alerts[restock]) delete alerts[restock];
                      else alerts[restock] = size;
                      patch({ alerts });
                    }}
                  >
                    {u.alerts[restock]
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
                        Seller · {p.brand} Official{" "}
                        {o.store === u.store ? "♥" : ""}
                      </small>
                    </div>
                    {size && !o.sizes.includes(size) ? (
                      "Sold out"
                    ) : (
                      <a href={o.url} target="_blank" rel="noreferrer">
                        Visit <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                ))}
                <small>Sample listings open retailer homepages.</small>
                <History key={p.id} p={p} size={size} />
              </div>
            </div>
            <h2>Similar styles you might love</h2>
            <Grid
              {...actions}
              items={products
                .filter(
                  (x) =>
                    x.id !== id &&
                    (x.style === p.style || x.category === p.category),
                )
                .map((x) => ({
                  p: x,
                  label:
                    x.category === p.category
                      ? "Similar style"
                      : "Same aesthetic",
                }))}
            />
          </>
        ) : page === "Home" ? (
          <>
            <div className="welcome row">
              <h1>
                Hi, {u.name || "there"} <Sparkles />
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
            <div className="chips flex">
              {cats.map((x) => (
                <button
                  key={x}
                  className={chip === x ? "on pill" : "pill"}
                  onClick={() => {
                    C(x);
                    L(8);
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
            <Grid
              {...actions}
              items={picks.slice(0, limit).map((p) => ({
                p,
                label:
                  p.id === 0
                    ? "Price drop"
                    : p.id === 2
                      ? "Under ₹999"
                      : p.id === 3
                        ? "Good time to buy"
                        : "",
              }))}
            />
            {picks.length > limit && (
              <button className="pill space" onClick={() => L(16)}>
                Show more
              </button>
            )}
            <button className="back" onClick={updates}>
              <Bell />
              {u.updates[0]}
            </button>
          </>
        ) : page === "Search" ? (
          <>
            <h1>Search</h1>
            {bar}
            {photo && (
              <p>
                <img width="60" src={photo} /> Simulated visual results · sample
                tops
              </p>
            )}
            {!q && (
              <div className="chips flex">
                {[
                  "Burgundy fitted top under ₹1,200",
                  "Black wide-leg trousers for college",
                  "Coquette",
                  "Under ₹999",
                ].map((x) => (
                  <button key={x} className="pill" onClick={() => run(x)}>
                    {x}
                  </button>
                ))}
              </div>
            )}
            <div className="row space tools">
              <button className="pill" onClick={() => M("Filters")}>
                <SlidersHorizontal />
                Filters {Object.values(filters).filter(Boolean).length || ""}
              </button>
              {rank}
              <button
                onClick={() => patch({ queries: toggle(u.queries, key) })}
              >
                <Bookmark
                  fill={u.queries.includes(key) ? "currentColor" : "none"}
                />
                {u.queries.includes(key) ? "Monitoring" : "Save search"}
              </button>
            </div>
            {custom}
            <h2>
              {hits.length} {hits.length === 1 ? "style" : "styles"}{" "}
              {q && "for “" + q + "”"}
            </h2>
            {!hits.length ? (
              <button className="pill" onClick={() => run("")}>
                Clear search and filters
              </button>
            ) : (
              <Grid
                {...actions}
                items={hits.map((r, i) => ({
                  ...r,
                  label:
                    r.match < 100
                      ? "Similar style"
                      : i === 0
                        ? [
                            "Best overall value",
                            "Lowest price",
                            "Best quality",
                            "Top rated",
                            "Closest match",
                            "Your top pick",
                          ][modes.indexOf(u.mode)]
                        : r.p.offers.length > 1
                          ? "Same item · " + r.p.offers.length + " stores"
                          : "",
                }))}
              />
            )}
            {q && hits.length > 0 && hits.length < 5 && (
              <>
                <h2>More like this</h2>
                <Grid
                  {...actions}
                  items={search("", filters, u.mode, u.weights)
                    .filter(
                      (r) =>
                        !hits.some((h) => h.p === r.p) &&
                        (r.p.category === hits[0].p.category ||
                          r.p.style === hits[0].p.style) &&
                        r.offer.cost <=
                          +(
                            q
                              .replaceAll(",", "")
                              .match(/under\D*(\d+)/i)?.[1] || Infinity
                          ),
                    )
                    .map((r) => ({
                      ...r,
                      label:
                        r.p.category === hits[0].p.category
                          ? "Similar style"
                          : "Same aesthetic",
                    }))}
                />
              </>
            )}
          </>
        ) : page === "Saved" ? (
          <>
            <h1>Saved</h1>
            <div className="chips flex">
              {["Products", "Searches", "Alerts", "Updates"].map((x) => (
                <button
                  className={x === tab ? "pill on" : "pill"}
                  key={x}
                  onClick={() => {
                    B(x);
                    if (x === "Updates") patch({ read: true });
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            {tab === "Products" ? (
              u.saved.length ? (
                <Grid
                  {...actions}
                  items={u.saved.map((i) => ({ p: products[i] }))}
                />
              ) : (
                <p>Tap a heart to save a style.</p>
              )
            ) : tab === "Searches" ? (
              u.queries.length ? (
                u.queries.map((x) => {
                  const [s, f] = JSON.parse(x);
                  return (
                    <div className="row offer" key={x}>
                      <button onClick={() => run(s, f)}>
                        {s || "All styles"} · {Object.values(f).join(" ")}
                      </button>
                      <button
                        onClick={() => patch({ queries: toggle(u.queries, x) })}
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
              Object.keys(u.alerts).length ? (
                Object.entries(u.alerts).map(([k, v]) => {
                  const i = +k.split("-")[0];
                  return (
                    <div className="row offer" key={k}>
                      <button
                        onClick={() => {
                          open(i);
                          S(k.split("-")[1] || "");
                        }}
                      >
                        {products[i].name} ·{" "}
                        {k.includes("-") && !k.endsWith("-price")
                          ? "Restock " + v
                          : (k.split("-")[1] || "Any size") +
                            " · Below " +
                            money(+v)}
                      </button>
                      <button
                        onClick={() => {
                          let alerts = { ...u.alerts };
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
                <p>
                  Set a target price or select a sold-out size on a product.
                </p>
              )
            ) : (
              <>
                <button
                  className="primary"
                  disabled={!u.notify}
                  onClick={simulate}
                >
                  {u.notify
                    ? "Simulate next update"
                    : "Updates paused in profile"}
                </button>
                {u.updates.map((x, i) => (
                  <p className="offer" key={i}>
                    {x}
                  </p>
                ))}
              </>
            )}
          </>
        ) : (
          <div className="profile">
            <button className="back" onClick={() => go("Home")}>
              <ArrowLeft /> Home
            </button>
            <h1>Your profile</h1>
            <label>
              Display name
              <input
                maxLength={24}
                value={u.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            {select("Preferred size", u.size, sizes, (size) => patch({ size }))}
            {select("Preferred retailer", u.store, stores, (store) =>
              patch({ store }),
            )}
            <label>
              Preferred budget (₹)
              <input
                type="number"
                min="1"
                value={u.budget}
                onChange={(e) => patch({ budget: e.target.value })}
              />
            </label>
            {rank}
            {custom}
            <label>
              <input
                type="checkbox"
                checked={u.notify}
                onChange={() => patch({ notify: !u.notify })}
              />{" "}
              In-app notifications
            </label>
            <button
              className="primary"
              onClick={() =>
                run("", { budget: u.budget, size: u.size, retailer: u.store })
              }
            >
              Shop my preferences
            </button>
            <p>Changes save automatically on this device.</p>
          </div>
        )}
        <footer>
          Picksy prototype · Illustrative prices, offers, stock, reviews,
          history and alerts.
        </footer>
      </main>
      {modal && (
        <div className="shade" onClick={() => M("")}>
          <div role="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => M("")}>
                <X />
              </button>
            </div>
            {modal === "Filters" ? (
              <>
                <div className="fields">
                  <label>
                    Budget up to ₹
                    <input
                      type="number"
                      value={filters.budget || ""}
                      onChange={(e) =>
                        F({ ...filters, budget: e.target.value })
                      }
                    />
                  </label>
                  {Object.entries(options).map(([k, v]) =>
                    select(k, filters[k], v, (s) => F({ ...filters, [k]: s })),
                  )}
                </div>
                <div className="row">
                  <button onClick={() => F({})}>Reset</button>
                  <button className="primary" onClick={() => M("")}>
                    Show {hits.length} {hits.length === 1 ? "style" : "styles"}
                  </button>
                </div>
              </>
            ) : modal === "Image search" ? (
              <>
                <p>
                  Upload a photo to preview a sample search. Images stay on this
                  device. No image recognition runs.
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) run("Tops", {}, URL.createObjectURL(file));
                  }}
                />
              </>
            ) : modal === "Share" ? (
              <>
                <input
                  readOnly
                  value={location.href}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  className="primary"
                  onClick={async (e) => {
                    const b = e.currentTarget;
                    try {
                      await navigator.clipboard.writeText(location.href);
                      b.textContent = "Copied";
                    } catch {
                      b.textContent = "Select the link above to copy";
                    }
                  }}
                >
                  Copy link
                </button>
              </>
            ) : (
              p && (
                <>
                  <label>
                    Notify below ₹
                    <input
                      type="number"
                      value={target}
                      onChange={(e) => A(e.target.value)}
                    />
                  </label>
                  <button
                    className="primary"
                    disabled={
                      !(
                        +target > 1 &&
                        +target <= (active?.cost ?? 0) &&
                        Number.isInteger(+target)
                      )
                    }
                    onClick={() => {
                      patch({
                        alerts: { ...u.alerts, [priceKey]: target },
                        saved: [...new Set([p.id, ...u.saved])],
                      });
                      M("");
                    }}
                  >
                    Save alert
                  </button>
                  <p>
                    Choose up to {money(active?.cost ?? 0)}. Try a simulated
                    drop in Saved → Updates.
                  </p>
                </>
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
