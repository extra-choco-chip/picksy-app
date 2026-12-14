import { collections, findRetail } from "./discovery";
import React from "react";
import { parseRetail, type Listing } from "./retail";
import { money } from "./data";
export function Retail() {
  const [rows, setRows] = React.useState<Listing[]>([]);
  const [error, setError] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [brand, setBrand] = React.useState("");
  const [limit, setLimit] = React.useState(8);
  React.useEffect(() => {
    const controller = new AbortController();
    fetch("/retail.json", { cache: "no-store", signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        setRows(parseRetail(await r.json()));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, []);
  const results = findRetail(rows, query, brand);
  const collection = collections[brand as keyof typeof collections];
  return (
    <section className="retail" aria-labelledby="retail-title">
      <h2 id="retail-title">Retailer finds</h2>
      <p>
        Check current prices and sizes at the store. Demo alerts don’t apply.
      </p>
      {error && (
        <p role="alert">
          Historical prices are unavailable. You can still browse brand links.
        </p>
      )}
      <div className="flex">
        {[
          "",
          ...new Set([
            ...Object.keys(collections),
            ...rows.map((r) => r.store),
          ]),
        ].map((b) => (
          <button
            key={b}
            className={"pill" + (brand === b ? " on" : "")}
            aria-pressed={brand === b}
            onClick={() => {
              setBrand(b);
              setLimit(8);
            }}
          >
            {b || "All stores"}
          </button>
        ))}
      </div>
      <input
        type="search"
        aria-label="Search retailer finds"
        placeholder="Search retailer finds by store or style"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(8);
        }}
      />
      <p role="status">
        {results.length} product {results.length === 1 ? "link" : "links"}
      </p>
      <div className="retailList">
        {results.slice(0, limit).map((x) => (
          <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
            <small>{x.store} ↗</small>
            <b>{x.name}</b>
            {"price" in x ? (
              <>
                <span>{money(x.price)} previously listed</span>
                <small>
                  {x.source === "indexed"
                    ? "Indexed page reviewed"
                    : "Feed dated"}{" "}
                  {x.reviewed}
                </small>
                {x.sizes !== null && (
                  <small>
                    {x.sizes.length
                      ? "Sizes then · " + x.sizes.join(", ")
                      : "Sold out then"}
                  </small>
                )}
              </>
            ) : (
              <small>Check price and sizes ↗</small>
            )}
          </a>
        ))}
      </div>
      {results.length > limit && (
        <button className="pill" onClick={() => setLimit((n) => n + 12)}>
          Show more · {results.length - limit} left
        </button>
      )}
      {!results.length && (
        <p role="status">No retailer finds match. Try another keyword.</p>
      )}
      {collection && (
        <a className="pill" href={collection} target="_blank" rel="noreferrer">
          Explore {brand}{" "}
          {brand === "House of S"
            ? "dresses"
            : brand === "Jaipur Cloth"
              ? "kurta sets"
              : "kurtas"}{" "}
          ↗
        </a>
      )}
    </section>
  );
}
