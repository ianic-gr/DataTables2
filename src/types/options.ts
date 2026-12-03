import type { Component } from "vue";

export interface HeaderIcons {
  advancedFilters: string;
  search: string;
  columns: string;
  download: string;
  refresh: string;
  options: string;
  print: string;
  close: string;
  excel: string;
  csv: string;
  pdf: string;
  drag: string;
  eraser: string;
}

/** Options given to `app.use(DataTables, options)`, after defaults are applied. */
export interface PluginOptions {
  options: TableOptions;
  header: {
    icons: HeaderIcons;
  };
}

/** What a user may pass to `app.use(DataTables, options)`. */
export type PluginInstallOptions = {
  options?: TableOptions;
  header?: {
    icons?: Partial<HeaderIcons>;
  };
};

/** An entry in a header menu, bound to `v-list-item`. */
export interface MenuItem {
  title: string;
  onClick?: () => unknown;
  prependIcon?: string;
  [prop: string]: unknown;
}

export interface HeaderComponents {
  toolbar?: Component;
  search?: Component;
  columns?: Component;
  download?: Component;
  refreshTable?: Component;
  options?: Component;
  hardFilters?: Component;
}

export interface TableHeaderOptions {
  components?: HeaderComponents;
  export?: {
    /** Props merged into the Print / Excel / CSV / PDF menu items. */
    buttons?: Record<string, unknown>;
  };
}

/** The `options` prop: plugin keys plus any `v-data-table` prop. */
export interface TableOptions {
  color?: string;
  showSelect?: boolean;
  fixedHeader?: boolean;
  fixedFooter?: boolean;
  header?: TableHeaderOptions | false | null;
  globalButtons?: MenuItem[];
  expandedRowRenderer?: Component;
  advancedFilters?: {
    onMounted?: () => unknown;
  };
  [prop: string]: unknown;
}
