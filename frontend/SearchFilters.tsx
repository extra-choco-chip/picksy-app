import React, { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { money, type Filters, cleanFilters } from "./data";

type Props = {
  filters: Filters;
  apply: (filters: Filters) => void;
  options: Record<string, string[]>;
  count: (filters: Filters) => number;
  children: React.ReactNode;
};
function caption(key: string, value: string) {
  if (key === "budget") return "Up to " + money(Number(value));
  if (key === "rating") return value + "★ and up";
  if (key === "size") return "Size " + value;
  return value;
}

export function SearchFilters({
  filters,
  apply,
  options,
  count,
  children,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Filters>({});
  const entries = Object.entries(filters);
  const total = count(cleanFilters(draft));
  function change(key: string, value: string) {
    setDraft({ ...draft, [key]: value });
  }
  return (
    <>
      <div className="row space tools">
        <button
          className="pill"
          onClick={() => {
            setDraft(filters);
            dialog.current?.showModal();
          }}
        >
          <SlidersHorizontal />
          Filters {entries.length || ""}
        </button>
        {children}
      </div>
      {!!entries.length && (
        <div
          className="activeFilters"
          role="group"
          aria-label="Applied filters"
        >
          {entries.map(([key, value]) => {
            const label = caption(key, value);
            return (
              <button
                key={key}
                aria-label={"Remove " + label}
                onClick={() => apply(cleanFilters({ ...filters, [key]: "" }))}
              >
                {label}
                <X size={15} />
              </button>
            );
          })}
          <button className="clear" onClick={() => apply({})}>
            Clear all
          </button>
        </div>
      )}
      <dialog
        className="filterSheet"
        ref={dialog}
        aria-labelledby="filterTitle"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <form
          className="filterForm"
          onSubmit={(e) => {
            e.preventDefault();
            apply(cleanFilters(draft));
            dialog.current?.close();
          }}
        >
          <div className="row">
            <h2 id="filterTitle">Filters</h2>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="fields">
            <label>
              Budget up to ₹
              <input
                type="number"
                min="1"
                inputMode="numeric"
                value={draft.budget || ""}
                onChange={(e) => change("budget", e.target.value)}
              />
            </label>
            {Object.entries(options).map(([k, list]) => (
              <label key={k}>
                {k}
                <select
                  value={draft[k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                >
                  <option value="">Any</option>
                  {list.map((x) => (
                    <option key={x} value={x}>
                      {x}
                      {k === "rating" ? "+" : ""}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="row">
            <button type="button" onClick={() => setDraft({})}>
              Reset
            </button>
            <button className="primary" aria-live="polite">
              Show {total} {total === 1 ? "style" : "styles"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
