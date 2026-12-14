/// <reference types="vite/client" />

import { PhotoPicker } from "./PhotoPicker";
import type { Photo } from "./visual";
import { Tracking, CatalogueProvider } from "./Tracking";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { X } from "lucide-react";
import {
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
  const tracking = React.useContext(Tracking);
  const { shopper, patch, temporary } = useShopper();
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
    [photo, setPhoto] = useState<Photo>(),
    [tab, setTab] = useState("Products"),
    [limit, setLimit] = useState(8);
  const p = id === null ? null : productById(id);
  const dialog = React.useRef<HTMLDialogElement>(null);
  React.useLayoutEffect(() => {
    if (!modal) return;
    const element = dialog.current!;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement)
        trigger.focus({ preventScroll: true });
    };
  }, [modal]);
  React.useEffect(() => {
    function restore() {
      const key = location.hash.slice(1);
      setId(/^\d+$/.test(key) && productById(+key) ? +key : null);
      setModal("");
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function top() {
    window.scrollTo(0, 0);
    setModal("");
  }
  function go(dest: string) {
    if (id !== null && dest === page && history.state?.picksyDetail) {
      history.back();
      return;
    }
    setPage(dest);
    if (dest !== "Search") setPhoto(undefined);
    setId(null);
    history.replaceState(null, "", location.pathname + location.search);
    top();
  }
  function run(s: string, f: Filters = {}, img?: Photo) {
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
    if (id === null) history.pushState({ picksyDetail: true }, "", "#" + i);
    else history.replaceState(history.state, "", "#" + i);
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
        {temporary && (
          <p role="status">
            Browser storage is unavailable. Changes will last only until you
            reload this tab.
          </p>
        )}
        {tracking.status.includes("again") && (
          <button className="back" onClick={tracking.refresh}>
            Showing last known prices. {tracking.status}
          </button>
        )}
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
            temporary={temporary}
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
        <dialog
          ref={dialog}
          className="popup"
          aria-labelledby="popup-title"
          onCancel={(e) => {
            e.preventDefault();
            setModal("");
          }}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const box = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < box.left ||
              e.clientX > box.right ||
              e.clientY < box.top ||
              e.clientY > box.bottom
            )
              setModal("");
          }}
        >
          <div>
            <div className="row">
              <h2 id="popup-title">{modal}</h2>
              <button aria-label="Close" onClick={() => setModal("")}>
                <X />
              </button>
            </div>
            {modal === "Image search" ? (
              <PhotoPicker onResult={(result) => run("", {}, result)} />
            ) : modal === "Share" ? (
              <>
                <input
                  aria-label="Product link"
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
                    Choose up to {money(active?.cost ?? 0)}.{" "}
                    {tracking.history
                      ? "See price changes in Saved → Updates."
                      : "Try a simulated drop in Saved → Updates."}
                  </p>
                </>
              )
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
root.render(
  import.meta.env.MODE === "api" ? (
    <CatalogueProvider>
      <App />
    </CatalogueProvider>
  ) : (
    <App />
  ),
);
