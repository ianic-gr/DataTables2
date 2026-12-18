/**
 * docs/nav.ts
 *
 * Navigation of the documentation app. Every page in `src/pages` should be listed here.
 * The order of the items is also the order of the "previous / next" links at the bottom of every page.
 */

export interface DocsNavItem {
  title: string;
  to: string;
  /** Icon of the page card on the introduction page. */
  icon: string;
  /** Extra words matched by the search dialog. */
  keywords?: string;
  /** Shows a small chip next to the title. */
  badge?: string;
}

export interface DocsNavGroup {
  title: string;
  icon: string;
  items: DocsNavItem[];
}

export const docsNav: DocsNavGroup[] = [
  {
    title: "Getting started",
    icon: "mdi-rocket-launch-outline",
    items: [
      { title: "Introduction", to: "/", icon: "mdi-home-outline", keywords: "features install setup nuxt quick start requirements" },
      { title: "Table modes", to: "/table-modes", icon: "mdi-table-cog", keywords: "client server virtual api" },
    ],
  },
  {
    title: "Columns",
    icon: "mdi-table-column",
    items: [
      { title: "Column definitions", to: "/columns", icon: "mdi-table-column", keywords: "ColumnDef headers key value hidden printable lock" },
      { title: "Cell renderers", to: "/cell-renderers", icon: "mdi-palette-outline", keywords: "cell vnode DTLink DTButton DTActionButtons" },
    ],
  },
  {
    title: "Filtering",
    icon: "mdi-filter-variant",
    items: [
      { title: "Advanced filters", to: "/advanced-filters", icon: "mdi-filter-variant", keywords: "advancedFilter select date range comparison custom" },
      { title: "Hard filters", to: "/hard-filters", icon: "mdi-filter-check-outline", keywords: "chips preset hardFilters" },
    ],
  },
  {
    title: "Customisation",
    icon: "mdi-tune-variant",
    items: [
      { title: "Table options", to: "/options", icon: "mdi-tune-variant", keywords: "options header expanded rows toolbar" },
      { title: "Internationalisation", to: "/i18n", icon: "mdi-translate", keywords: "i18n locale el de pt translations" },
    ],
  },
  {
    title: "API",
    icon: "mdi-code-braces",
    items: [
      { title: "Methods, events & hooks", to: "/methods", icon: "mdi-function-variant", keywords: "refreshTable refetchData triggerHook ref" },
      { title: "State persistence", to: "/state", icon: "mdi-content-save-outline", keywords: "localStorage saved state" },
      { title: "Export & print", to: "/export", icon: "mdi-tray-arrow-down", keywords: "excel xlsx csv pdf print download" },
    ],
  },
  {
    title: "Tools",
    icon: "mdi-toolbox-outline",
    items: [
      { title: "Debugging", to: "/debugging", icon: "mdi-bug-outline", keywords: "debug panel log store" },
      { title: "Playground", to: "/playground", icon: "mdi-flask-outline", keywords: "json editor live try", badge: "live" },
      { title: "Changelog", to: "/changelog", icon: "mdi-history", keywords: "release notes versions history what's new" },
    ],
  },
];

export const docsNavFlat: (DocsNavItem & { group: string })[] = docsNav.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.title })),
);

export const repoUrl = "https://github.com/ianic-gr/DataTables2";
export const npmUrl = "https://www.npmjs.com/package/@ianicdev/datatables2";
