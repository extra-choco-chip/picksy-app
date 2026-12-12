import React from "react";
import { House, Search, Heart, Bell } from "lucide-react";
import type { Shopper } from "../useShopper";
type Props = {
  page: string;
  go: (value: string) => void;
  shopper: Shopper;
  updates: () => void;
  setTab: (value: string) => void;
};
export function Header({ page, go, shopper, updates, setTab }: Props) {
  return (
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
                  setTab("Products");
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
            className={!shopper.read && shopper.notify ? "dot" : ""}
            onClick={updates}
          >
            <Bell />
          </button>
          <button
            className="avatar"
            aria-label="Profile"
            onClick={() => go("Profile")}
          >
            {(shopper.name || "I")[0]}
          </button>
        </div>
      </div>
    </header>
  );
}
