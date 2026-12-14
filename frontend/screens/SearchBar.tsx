import { festExample } from "../intent";
import React from "react";
import { Search, Camera } from "lucide-react";
import { products } from "../data";
import type { RunSearch } from "./types";
type Props = {
  draft: string;
  setDraft: (value: string) => void;
  run: RunSearch;
  setModal: (value: string) => void;
};
export function SearchBar({ draft, setDraft, run, setModal }: Props) {
  return (
    <form
      className="searchForm"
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
        aria-label="Search styles"
        list="ideas"
        placeholder="Search for styles, brands or a look..."
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <datalist id="ideas">
        {[
          festExample,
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
        onClick={() => setModal("Image search")}
      >
        <Camera />
      </button>
    </form>
  );
}
