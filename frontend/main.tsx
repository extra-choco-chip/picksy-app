/// <reference types="vite/client" />

import { loadCatalogue } from "./catalogue";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { X } from "lucide-react";
import {
  products,
  productById,
  parseQuery,
  search,
  cleanFilters,
  money,
  bestOffer,
  type Filters,
} from "./data";
import { useShopper, toggle } from "./useShopper";
import { useRanking } from "./Ranking";
import "./style.css";
import { Header } from "./screens/Header";
import { SearchBar } from "./screens/SearchBar";
import { Home } from "./screens/Home";
import { SearchResults } from "./screens/SearchResults";
import { Saved } from "./screens/Saved";
import { Profile } from "./screens/Profile";
import { ProductDetail } from "./screens/ProductDetail";
function App() {
  const { shopper, patch } = useShopper();
  const { rank, custom } = useRanking(shopper, patch);
  const [page, setPage] = useState("Home"),
    [id, setId] = useState<number | null>(() =>
      productById(+location.hash.slice(1)) && location.hash
        ? +location.hash.slice(1)
        : null,
    ),
    [query, setQuery] = useState(""),
    [draft, setDraft] = useState(""),
    [filters, setFilters] = useState<Filters>({}),
    [modal, setModal] = useState(""),
    [chip, setChip] = useState("For you"),
    [size, setSize] = useState(""),
    [target, setTarget] = useState(""),
    [photo, setPhoto] = useState(""),
    [tab, setTab] = useState("Products"),
    [limit, setLimit] = useState(8);
  const p = id === null ? null : productById(id);
  function top() {
    window.scrollTo(0, 0);
    setModal("");
  }
  function go(dest: string) {
    setPage(dest);
    setId(null);
    history.replaceState(null, "", location.pathname);
    top();
  }
  function run(s: string, f: Filters = {}, img = "") {
    go("Search");
    setQuery(s);
    setDraft(s);
    setFilters(cleanFilters(f));
    setPhoto(img);
  }
  function open(i: number) {
    setId(i);
    setSize(
      page === "Search"
        ? filters.size || parseQuery(query).size || shopper.size
        : shopper.size,
    );
    top();
    history.replaceState(null, "", "#" + i);
  }
  function save(i: number) {
    patch({ saved: toggle(shopper.saved, i) });
  }
  const actions = { saved: shopper.saved, save, open };
  const bar = (
    <SearchBar
      draft={draft}
      setDraft={setDraft}
      run={run}
      setModal={setModal}
    />
  );
  function updates() {
    setTab("Updates");
    go("Saved");
    patch({ read: true });
  }
  function simulate() {
    const messages = Object.entries(shopper.alerts)
      .filter(([key]) => productById(+key.split("-")[0]))
      .map(
        ([k, v]) =>
          productById(+k.split("-")[0])?.name +
          " · " +
          (k.includes("-") && !k.endsWith("-price")
            ? v + " back in stock"
            : (k.split("-")[1] || "Any size") +
              " · Price dropped to " +
              money(+v - 1)),
      );
    shopper.queries.forEach((x) => {
      const [s, f] = JSON.parse(x),
        r = search(s, f, shopper.mode, shopper.weights)[0];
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
        ...shopper.updates,
      ],
      read: false,
    });
  }
  const active = p ? bestOffer(p, size) : undefined;
  const priceKey = size ? id + "-" + size + "-price" : String(id);
  return (
    <>
      <Header
        page={page}
        go={go}
        shopper={shopper}
        updates={updates}
        setTab={setTab}
      />{" "}
      <main className="wrap">
        {p ? (
          <ProductDetail
            key={p.id}
            p={p}
            shopper={shopper}
            patch={patch}
            page={page}
            go={go}
            actions={actions}
            size={size}
            setSize={setSize}
            active={active}
            priceKey={priceKey}
            setModal={setModal}
            setTarget={setTarget}
          />
        ) : page === "Home" ? (
          <Home
            shopper={shopper}
            actions={actions}
            bar={bar}
            chip={chip}
            setChip={setChip}
            limit={limit}
            setLimit={setLimit}
            run={run}
            updates={updates}
          />
        ) : page === "Search" ? (
          <SearchResults
            shopper={shopper}
            patch={patch}
            actions={actions}
            bar={bar}
            query={query}
            filters={filters}
            setFilters={setFilters}
            photo={photo}
            run={run}
            rank={rank}
            custom={custom}
          />
        ) : page === "Saved" ? (
          <Saved
            shopper={shopper}
            patch={patch}
            tab={tab}
            setTab={setTab}
            actions={actions}
            setSize={setSize}
            run={run}
            simulate={simulate}
          />
        ) : (
          <Profile
            shopper={shopper}
            patch={patch}
            rank={rank}
            custom={custom}
            go={go}
            run={run}
          />
        )}
        <footer>
          Picksy prototype · Illustrative prices, offers, stock, reviews,
          history and alerts.
        </footer>
      </main>
      {modal && (
        <div className="shade" onClick={() => setModal("")}>
          <div role="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => setModal("")}>
                <X />
              </button>
            </div>
            {modal === "Image search" ? (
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
                      onChange={(e) => setTarget(e.target.value)}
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
                        alerts: { ...shopper.alerts, [priceKey]: target },
                        saved: [...new Set([p.id, ...shopper.saved])],
                      });
                      setModal("");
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
const root = createRoot(document.getElementById("root")!);
async function start() {
  if (import.meta.env.MODE === "api") {
    root.render(
      <main className="wrap" role="status">
        Loading styles…
      </main>,
    );
    try {
      const catalogue = await loadCatalogue(products);
      // Install the validated snapshot once, before any screen reads it.
      products.splice(0, products.length, ...catalogue);
    } catch {
      root.render(
        <main className="wrap">
          <h1>We couldn’t load the catalogue.</h1>
          <button className="primary" onClick={start}>
            Try again
          </button>
        </main>,
      );
      return;
    }
  }
  root.render(<App />);
}
void start();
