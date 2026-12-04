/**
 * docs/nav.ts
 *
 * Navigation of the documentation app. Every page in `src/pages` should be listed here.
 */

export interface DocsNavItem {
  title: string;
  to: string;
  icon: string;
}

export interface DocsNavGroup {
  title: string;
  items: DocsNavItem[];
}

export const docsNav: DocsNavGroup[] = [
  {
    title: "Getting started",
    items: [
      { title: "Introduction", to: "/", icon: "mdi-home-outline" },
      { title: "Table modes", to: "/table-modes", icon: "mdi-table-cog" },
    ],
  },
  {
    title: "Columns",
    items: [
      { title: "Column definitions", to: "/columns", icon: "mdi-table-column" },
      { title: "Cell renderers", to: "/cell-renderers", icon: "mdi-palette-outline" },
    ],
  },
  {
    title: "Filtering",
    items: [
      { title: "Advanced filters", to: "/advanced-filters", icon: "mdi-filter-variant" },
      { title: "Hard filters", to: "/hard-filters", icon: "mdi-filter-check-outline" },
    ],
  },
  {
    title: "Customisation",
    items: [
      { title: "Table options", to: "/options", icon: "mdi-tune-variant" },
      { title: "Internationalisation", to: "/i18n", icon: "mdi-translate" },
    ],
  },
  {
    title: "API",
    items: [
      { title: "Methods, events & hooks", to: "/methods", icon: "mdi-function-variant" },
      { title: "State persistence", to: "/state", icon: "mdi-content-save-outline" },
      { title: "Export & print", to: "/export", icon: "mdi-tray-arrow-down" },
    ],
  },
  {
    title: "Tools",
    items: [
      { title: "Debugging", to: "/debugging", icon: "mdi-bug-outline" },
      { title: "Playground", to: "/playground", icon: "mdi-flask-outline" },
      { title: "Changelog", to: "/changelog", icon: "mdi-history" },
    ],
  },
];
