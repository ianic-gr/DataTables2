# Changelog

All notable changes to `@ianicdev/datatables2` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, releases are grouped by minor version; the date
range covers the first and last patch release of that line. Dependency-only updates are summarised.

## [1.1.1] - 2026-12-29

### Security

- Print now escapes cell values and column titles. HTML in the row data used to be inserted into the page as is, so it could run scripts. If a column's `value()` returns HTML, it is now printed as text.
- CSV export now puts a `'` in front of text that starts with `=`, `+`, `-`, `@`, `|` or `%`, so spreadsheet apps don't run it as a formula. This also applies to text such as `+30 210…` phone numbers; real numbers are unchanged.
- `DTLink`, `DTButton` and `DTActionButtons` now drop an `href` that isn't relative, `http(s):`, `mailto:` or `tel:`, such as `javascript:`.

### Changed

- `print-js`, `export-to-csv`, `file-saver`, `sortablejs` and `@vueuse/integrations` are no longer bundled into `dist`. They are installed with the plugin, so `npm audit` in your app now covers them.

## [1.1.0] - 2026-12-28

### Added

- "Select all" checkbox in the Columns dialog, to select or deselect every column at once. It uses a new `$datatables.selectAll` string; add it if you maintain your own locale.

## [1.0.3] - 2026-12-18

### Changed

- `vue`, `vuetify`, `pinia` and `vue-i18n` are now `peerDependencies`, so the host app's copy is always the one used. `vue-router` and `@mdi/font` are optional peers. If your app doesn't already list `vue`, `vuetify`, `pinia` and `vue-i18n`, install them.
- `pinia` ^3 is now accepted as well as ^4.
- `xlsx`, `jspdf`, `jspdf-autotable` and `lodash` are no longer bundled into `dist`. They are still installed with the plugin, and npm can share them with your app.
- Removed the unused `qs`, `core-js` and `roboto-fontface` dependencies.

## [1.0.2] - 2026-12-09

### Changed

- Print, Excel, CSV and PDF now use only the columns the user has enabled, in the order set in the Columns dialog. They used to include every column, hidden ones too, in the declared order. Columns with `printable: false` are still always left out.

## [1.0.1] - 2026-12-04

### Fixed

- `null` and `undefined` cell values now render as `-`, as documented. They used to render as an empty cell.
- `updateAdvancedFilter()` now only filters the table it was called on. It used to filter every table on the page.
- `refetchData({ state })` now calls `api.get` once with the forced state, and that state stays on screen. It used to call the api twice more, ending on the default page size and without the forced search.
- `refetchData()` without `state` no longer forces the state from an earlier call again (this also affects the header's Refresh button).
- `userOptions.columns` (`selected`, `sorted`) is now applied by `refreshTable()` and `refetchData()`. It used to be ignored.
- The header search field now shows a search set in code.

### Added

- Test suite (Vitest): `npm test` and `npm run test:watch`.

## [1.0.0] - 2026-12-04

First stable release. No breaking changes from 0.16.0.

### Added

- Documentation app: `npm run dev` now serves one page per topic with live examples, their source, and a debug panel (state log, Pinia state, `localStorage` entry, hooks).
- Version and changelog in the docs app.

### Fixed

- `ColumnDef` type now includes `lock`, which was documented but missing from `lib/index.d.ts`.

## [0.16.0] - 2026-12-03

### Changed

- Full TypeScript support: the source is now TypeScript, with internal types in `src/types`.

## [0.15.x] - 2026-07-31 to 2026-11-26

### Added

- Portuguese (`pt`) translations.
- Attributes on `<DataTable>` (`class`, `style`, `elevation`...) now go onto the wrapping `v-card`.

### Changed

- **Vuetify 4** is now required.

### Fixed

- Responsive layout of the filters header.

## [0.14.x] - 2026-06-03 to 2026-07-16

### Added

- Virtual mode: `virtual` prop renders `v-data-table-virtual`, with Selected / Filtered / Total counts in the footer.
- `excelCellFormat` on columns: Excel export uses the raw value with that number format.

### Changed

- PDF export orientation.

### Fixed

- Excel export writes JS dates as real date cells.
- Selecting a column in the Columns dialog now enables its advanced filter field.
- `filterByValue` when an advanced filter key is invalid.
- Reactivity error with header components passed through `options`.
- Performance of client-side filtering (`useTableData`).

## [0.13.x] - 2026-04-22 to 2026-04-29

### Added

- `updateAdvancedFilter(key, value, comparison)` exposed method to set a filter in code.

### Fixed

- Resize observer error.

## [0.12.x] - 2026-03-11 to 2026-04-07

### Added

- More → **Clear Table Data**: reset search, advanced filters, hard filters and options per table.

### Changed

- Optimised client-side filtering (`useTableData`).
- Rolled back the Vue version after an incompatible update.

### Fixed

- Error in `refetchData`.

## [0.11.x] - 2026-01-20 to 2026-03-04

### Added

- Responsive header: toolbar actions move into the More menu on narrow tables.
- `ColumnDef<T>` type, then more typed fields (`value`, `cell`, `advancedFilter` options per component).

## [0.10.x] - 2025-11-20 to 2026-01-07

### Added

- `customFilterFn` in `advancedFilter`, to replace the built-in matching.
- `fixedHeader` / `fixedFooter` table options.
- Default plugin options (second argument of `app.use`).
- Drag-and-drop column reordering in the Columns dialog.

### Changed

- The `select` advanced filter uses `VAutocomplete` instead of `VSelect`.
- Server mode applies `filterReturnValue` to the filter value before calling `api.get`.

### Fixed

- `filterReturnValue` in advanced filters.

## [0.9.x] - 2025-11-06 to 2025-11-18

### Added

- German (`de`) translations and typed locale exports.
- `comparison` filter matching on client tables.

### Changed

- **Renamed the cell renderer components** to `DTLink`, `DTButton` and `DTActionButtons`.

### Fixed

- "Invalid Date" and other issues in the date-range advanced filter.
- Advanced filters not applying in some cases.
- Spacing in the table header.

## [0.8.x] - 2025-07-23 to 2025-11-06

### Added

- `header.icons` plugin option to change every header icon.

### Changed

- New table header design.
- Smaller library build (Rollup externals).

## [0.7.x] - 2025-07-04 to 2025-07-11

### Added

- `comparison` advanced filter component (`>`, `<`, `>=`, `<=`, `=`).
- `options.header: false` hides the whole header.

### Fixed

- Stale hard filters.
- Advanced filters are initialised by their filter key.
- Unexpected item reloads in server mode.

## [0.6.0] - 2025-07-01

### Added

- `valueFormatter` and `key` in `advancedFilter`.

## [0.5.x] - 2025-05-23 to 2025-06-23

### Added

- `filterReturnValue` in `advancedFilter`.

### Changed

- New filter icon and header button styles.

## [0.4.x] - 2025-04-11 to 2025-05-15

### Changed

- **Breaking:** column cell renderers are merged into one `cell` property.
- Excel export moved to a different package.
- Options list UI.

### Added

- Types for importing `useCellRendererFrameworks`.

### Fixed

- Typed exports.
- Null headers in the sorted columns list.
- Missing header styles in PDF export.
- Cell render warnings.
- Missing utility in server mode.

## [0.3.x] - 2025-03-31 to 2025-04-10

### Changed

- **Breaking:** server mode `api.get` must return the response itself (not a reactive wrapper).
- `returnObjectAttributesMap` values are paths into the response object.
- Updated Vuetify.

### Added

- CSS classes on expandable rows.
- TypeScript declarations (`lib/index.d.ts`).

### Fixed

- Stale reloading in server mode.

## [0.2.x] - 2024-11-14 to 2025-03-27

### Added

- `refreshTable(userOptions)` and `refetchData(userOptions)` accept state and columns to force.

### Fixed

- Item reloads only use the options state.
- Downgraded `vue-i18n` because of Nuxt build errors.

## [0.1.0] - 2024-11-07

### Added

- Hooks: `hardFilters:activate` and `hardFilters:deactivate` through `triggerHook`.
- Hard filter state is sent with server-mode requests, and the table state is provided to child components.

### Fixed

- Hard filters did not reload server-mode tables.

## [0.0.x] - 2024-07-09 to 2024-11-05

First releases:

- `<DataTable>` with client and server (`api`) modes, global search, advanced filters and locale support.
- Column manager, row action buttons and cell renderer components.
- Export to CSV, Excel and PDF, and print. Export filenames include the date.
- i18n through vue-i18n, with locales published at `@ianicdev/datatables2/locale`.
- `returnObjectAttributesMap` for server responses.
- Custom header components and advanced filter components, including a date-range picker.
- Persisted table state in `localStorage`, with a schema version, page size and integrity checks.
- Hard filters on client tables.
- `refreshTable` / `refetchData` methods and events.
