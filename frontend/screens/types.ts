import type { Filters } from "../data";
import type { Grid } from "../Cards";
import type { ComponentProps } from "react";
export type GridActions = Omit<ComponentProps<typeof Grid>, "items">;
export type RunSearch = (
  query: string,
  filters?: Filters,
  photo?: import("../visual").Photo,
) => void;
