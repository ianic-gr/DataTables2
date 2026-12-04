import type { Comparison } from "./filters";
import type { Component, VNodeChild } from "vue";
import type { DataTableHeader } from "vuetify/lib/types.mjs";

/** A row of table data. Rows are user-supplied, so their shape is open. */
export type DataItem = Record<string, any>;

export type BuiltInFilterComponent = "textfield" | "select" | "number" | "datepicker" | "comparison";

export interface SelectItem {
  title: string;
  value: unknown;
}

export interface AdvancedFilterOptions {
  /** Items for the `select` component. */
  items?: SelectItem[];
  /** moment.js format of the stored value, for the `datepicker` component. */
  returnFormat?: string;
  /** Any other prop or `on*` listener is bound to the field component. */
  [prop: string]: unknown;
}

export interface CustomFilterContext<T extends DataItem = DataItem> {
  value: any;
  filterValue: any;
  filterComparison: Comparison;
  header: Header<T>;
  item: T;
}

export interface AdvancedFilter<T extends DataItem = DataItem> {
  /** Filters on a different row property than the column's `key`. */
  key?: string;
  component?: BuiltInFilterComponent | Component;
  options?: AdvancedFilterOptions;
  /** Changes how the active-filter chip shows the value. */
  valueFormatter?: (context: { value: unknown; item?: SelectItem }) => unknown;
  /** Client: transforms the row value. Server: transforms the filter value. */
  filterReturnValue?: (context: { value: any; item?: T }) => unknown;
  /** Replaces the built-in matching (client modes). */
  customFilterFn?: (context: CustomFilterContext<T>) => boolean;
}

export interface CellContext<T extends DataItem = DataItem> {
  value: any;
  item: T;
  [key: string]: unknown;
}

/** Internal column definition: the runtime shape of the public `ColumnDef<T>`. */
export interface Header<T extends DataItem = DataItem> extends Omit<DataTableHeader<T>, "key" | "value"> {
  key: string;
  title?: string;
  excelCellFormat?: string;
  hidden?: boolean;
  printable?: boolean;
  /** Skips the plugin's cell slot so Vuetify renders the value. */
  lock?: boolean;
  value?: (item: T) => unknown;
  cell?: (context: CellContext<T>) => VNodeChild | Component;
  advancedFilter?: AdvancedFilter<T> | false;
}
