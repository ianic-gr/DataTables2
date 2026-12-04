import type { DataItem, Header } from "./columns";
import type { FilterQuery, HardFilter, HardFilterQuery } from "./filters";
import type { TableOptions } from "./options";
import type { Ref, ShallowRef } from "vue";

export interface SortItem {
  key: string;
  order?: boolean | "asc" | "desc";
}

/** Paging/sorting state reported by the Vuetify table. */
export interface TablePageOptions {
  page?: number;
  itemsPerPage?: number;
  sortBy?: readonly SortItem[];
  groupBy?: readonly SortItem[];
  search?: string | null;
}

export interface ApiGetParams {
  page?: number;
  /** `-1` means all rows. */
  itemsPerPage?: number;
  sortBy?: readonly SortItem[];
  search?: string | null;
  advancedFilters: FilterQuery;
  hardFilters: HardFilterQuery;
  headers: Header[] | null;
}

/** The `api` prop: turns on server mode. */
export interface TableApi {
  get: (params: ApiGetParams) => Promise<unknown>;
  /** lodash paths to the rows and the total in the response. */
  returnObjectAttributesMap?: {
    data?: string;
    total?: string;
  };
}

/** Props of the `DataTable` component. */
export interface TableProps {
  id: string;
  api?: TableApi;
  data?: DataItem[];
  options?: TableOptions;
  params?: Record<string, unknown>;
  hardFilters?: HardFilter[];
  headers?: Header[];
  loading?: boolean;
  locale?: string;
  title?: string;
  virtual?: boolean;
}

/** `TableProps` after defaults are applied. */
export type ResolvedTableProps = Required<Omit<TableProps, "api">> & Pick<TableProps, "api">;

/** Methods exposed by Table, TableVirtual and TableServer. */
export interface TableExposed {
  getItemsForPrint: () => Promise<DataItem[]>;
  reloadItems?: (userOptions?: TablePageOptions) => Promise<void>;
}

export type TableRef = Readonly<ShallowRef<TableExposed | null>>;

export type DownloadModalRef = Ref<boolean>;

export type BusEvent = "refreshTable" | "refetchData" | "advancedFilters:update" | "hardFilters:update";

export type BusEmits = (event: BusEvent, payload?: unknown) => void;

export type HookFn = (attrs: any) => void;

/** Per-table state kept in the datatables store and in localStorage. */
export interface TableState {
  id: string;
  search: {
    query: string;
  };
  advancedFilters: {
    query: FilterQuery;
  };
  hardFilters: {
    query: HardFilterQuery;
  };
  options: {
    hash: string | null;
    columns: {
      selected?: string[];
      sorted?: string[];
    };
    state: TablePageOptions;
  };
}

export type TableSection = Exclude<keyof TableState, "id">;
