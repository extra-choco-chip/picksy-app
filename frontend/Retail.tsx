import React from "react";
import { parseRetail, type Listing } from "./retail";
import { money } from "./data";
export function Retail() {
  const [rows, setRows] = React.useState<Listing[]>([]);
  const [error, setError] = React.useState(false);
  const [query, setQuery] = React.useState("");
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
  const results = rows.filter((x) =>
    query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((term) =>
        (x.store + " " + x.name + " " + x.sku).toLowerCase().includes(term),
      ),
  );
  return (
    <section className="retail" aria-labelledby="retail-title">
      <h2 id="retail-title">Retailer finds</h2>
      <p>
        Real product links · Historical prices in INR. Check today’s price and
        size at the store. Demo alerts don’t apply.
      </p>
      {error ? (
        <p role="alert">Retailer links are unavailable. Reload to retry.</p>
      ) : !rows.length ? (
        <p>Loading retailer links…</p>
      ) : (
        <>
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
          <div className="retailList">
            {results.slice(0, limit).map((x) => (
              <a
                key={x.store + x.sku}
                href={x.url}
                target="_blank"
                rel="noreferrer"
              >
                <small>{x.store} ↗</small>
                <b>{x.name}</b>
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
        </>
      )}
    </section>
  );
}
