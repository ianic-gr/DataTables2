import type { Header } from "./columns";

export type Comparison = ">" | "<" | ">=" | "<=" | "=";

/** A single stored filter value. */
export interface FilterEntry {
  value?: any;
  comparison?: Comparison;
}

/** Filters keyed by column key (or `advancedFilter.key`). */
export type FilterQuery = Record<string, FilterEntry>;

/** A preset filter chip. Any VChip prop is passed through. */
export interface HardFilter {
  text?: string;
  /** Stable id; the array index is used when left out. */
  value?: string | number;
  /** Selected on first load. */
  active?: boolean;
  /** Client-side filters, merged with the advanced filters. */
  args?: FilterQuery;
  /** Free-form payload for a server API. */
  query?: Record<string, unknown>;
  [prop: string]: unknown;
}

/** Active hard filters keyed by their id. */
export type HardFilterQuery = Record<string, HardFilter | null | undefined>;

export interface DateBounds {
  start: number;
  end: number;
}

export interface ActiveFilter {
  key: string;
  filterValue: any;
  filterComparison: Comparison;
  header: Header;
  customFilterFn: NonNullable<Exclude<Header["advancedFilter"], false | undefined>["customFilterFn"]> | null;
  dateBounds: DateBounds | null;
}

/** Id of a hard filter: its `value`, or its array index. */
export type HardFilterId = string | number;

/** Payload of the `advancedFilters` event bus `save` event. */
export interface AdvancedFilterSavePayload {
  key: string;
  value: unknown;
  comparison: Comparison;
}
