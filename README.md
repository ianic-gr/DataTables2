# DataTables2

[![npm](https://img.shields.io/npm/v/@ianicdev/datatables2.svg)](https://www.npmjs.com/package/@ianicdev/datatables2)
[![license](https://img.shields.io/npm/l/@ianicdev/datatables2.svg)](./LICENSE.md)

**DataTables2** is a Vue 3 + Vuetify plugin that wraps `v-data-table`, `v-data-table-server` and `v-data-table-virtual`
in one `<DataTable>` component, and adds search, filters, column management, export and persisted state.

- 📚 Docs, live examples & playground: `npm run dev` (see [Docs app](#docs-app))
- 📦 npm: [`@ianicdev/datatables2`](https://www.npmjs.com/package/@ianicdev/datatables2)
- 📝 Changelog: [CHANGELOG.md](./CHANGELOG.md)

---

## Table of contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Setup in a host app](#setup-in-a-host-app)
  - [Nuxt](#nuxt)
- [Quick start](#quick-start)
- [Table modes](#table-modes)
- [Component API](#component-api)
- [Column definitions (`ColumnDef`)](#column-definitions-columndef)
- [Advanced filters](#advanced-filters)
- [Hard filters](#hard-filters)
- [Server-side tables (`api`)](#server-side-tables-api)
- [Table `options`](#table-options)
- [Cell renderers](#cell-renderers)
- [Methods, events and hooks](#methods-events-and-hooks)
- [State persistence](#state-persistence)
- [Export and print](#export-and-print)
- [Internationalisation](#internationalisation)
- [Global plugin options](#global-plugin-options)
- [TypeScript](#typescript)
- [Developing this plugin](#developing-this-plugin)
- [Releasing](#releasing)
- [Known limitations and gotchas](#known-limitations-and-gotchas)
- [License](#license)

---

## Features

- **Search** – a debounced global search box.
- **Advanced filters** – a dialog with per-column filter fields (text, select, number, date range, numeric comparison,
  or your own component).
- **Hard filters** – preset filter chips that can be toggled.
- **Column manager** – show, hide (one by one or all at once) and drag-reorder columns.
- **Export and print** – Excel (`.xlsx`), CSV, PDF and print.
- **Custom cell rendering** – VNodes or components, plus ready-made link, button and action-menu renderers.
- **Expandable rows** – with a component you provide.
- **Persisted state** – search, filters, columns, sorting and paging are saved per table in `localStorage`.
- **Responsive header** – moves toolbar actions into the "More" menu when the table is narrow.
- **i18n** – English, Greek, German and Portuguese included.

---

## Requirements

The host application must install these packages (`peerDependencies`). They are **not bundled** into the plugin, so they are shared with your app:

| Package    | Version  | Why                                                   |
| ---------- | -------- | ----------------------------------------------------- |
| `vue`      | ^3.5     | Framework                                             |
| `vuetify`  | ^4       | All UI (uses `VDateInput` and `VNumberInput` too)     |
| `pinia`    | ^3 or ^4 | Per-table state store                                 |
| `vue-i18n` | ^11      | All labels go through `$t("$datatables.*")`           |

Optional peers:

- `@mdi/font`: the default icons are `mdi-*` names (see [Global plugin options](#global-plugin-options) to change them).
- `vue-router` (^4 or ^5): only needed if you use the `DTLink` / `DTButton` renderers with a `to` prop.

`moment`, `@vueuse/core`, `@vueuse/integrations`, `sortablejs`, `defu`, `lodash`, `xlsx`, `jspdf`, `jspdf-autotable`, `export-to-csv`, `file-saver` and `print-js` are regular dependencies. npm installs them with the plugin, and your app shares them if it already uses a compatible version.

---

## Installation

```bash
npm install @ianicdev/datatables2
```

---

## Setup in a host app

```ts
// main.ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import { createI18n } from "vue-i18n";
import vuetify from "./plugins/vuetify";

import DataTables from "@ianicdev/datatables2";
import { en, el, de, pt } from "@ianicdev/datatables2/locale";
import "@ianicdev/datatables2/styles.css";
import "@mdi/font/css/materialdesignicons.css";

import App from "./App.vue";

const i18n = createI18n({
  legacy: false, // Composition API mode is required
  locale: "en",
  fallbackLocale: "en",
  messages: {
    // Table strings MUST live under the `$datatables` key
    en: { $datatables: en /*, ...your own app messages */ },
    el: { $datatables: el },
    de: { $datatables: de },
    pt: { $datatables: pt },
  },
});

createApp(App)
  .use(vuetify)
  .use(createPinia())
  .use(i18n)
  .use(DataTables, {
    // optional: see "Global plugin options"
    options: { color: "primary" },
  })
  .mount("#app");
```

This registers a global, lazily loaded `<DataTable>` component.

> **Already using vue-i18n?** Merge the `$datatables` block into your existing messages. Don't create a second i18n instance.

### Nuxt

The table keeps its state in `localStorage` and only renders after it mounts in the browser. Register the plugin client-side and put tables inside `<ClientOnly>`; the rest of the page (including data fetching) can still render on the server.

```bash
npm install @ianicdev/datatables2 vuetify @mdi/font
npx nuxi module add pinia      # @pinia/nuxt
npx nuxi module add i18n       # @nuxtjs/i18n
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@nuxtjs/i18n"],
  css: ["@mdi/font/css/materialdesignicons.css", "@ianicdev/datatables2/styles.css"],
  build: { transpile: ["vuetify"] },
  i18n: { defaultLocale: "en", vueI18n: "./i18n.config.ts" },
});
```

```ts
// i18n/i18n.config.ts  (@nuxtjs/i18n v9+ resolves vueI18n from the i18n/ folder)
import { en, el, de, pt } from "@ianicdev/datatables2/locale";

export default defineI18nConfig(() => ({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: { en: { $datatables: en }, el: { $datatables: el }, de: { $datatables: de }, pt: { $datatables: pt } },
}));
```

```ts
// plugins/vuetify.ts  (skip if you already set up Vuetify, e.g. with vuetify-nuxt-module)
import "vuetify/styles";
import { createVuetify } from "vuetify";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createVuetify({ ssr: true }));
});
```

```ts
// plugins/datatables.client.ts  (".client": only runs in the browser)
import DataTables from "@ianicdev/datatables2";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(DataTables, { options: { color: "primary" } });
});
```

```vue
<template>
  <ClientOnly>
    <DataTable id="users-table" :headers="headers" :data="users" />
    <template #fallback><v-skeleton-loader type="table" /></template>
  </ClientOnly>
</template>
```

When the package is `npm link`-ed into a Nuxt app, dedupe the shared libraries with `vite: { resolve: { dedupe: [...] } }` in `nuxt.config.ts` (see [Testing inside a host project](#testing-inside-a-host-project-before-publishing)).

---

## Quick start

```vue
<script setup lang="ts">
import type { ColumnDef } from "@ianicdev/datatables2";

type User = { id: number; name: string; email: string; createdAt: string };

const headers: ColumnDef<User>[] = [
  { title: "ID", key: "id", hidden: true, advancedFilter: false },
  { title: "Name", key: "name" },
  { title: "Email", key: "email" },
  {
    title: "Created",
    key: "createdAt",
    advancedFilter: { component: "datepicker", options: { multiple: "range", returnFormat: "YYYY-MM-DD" } },
  },
];

const users = ref<User[]>([]);
const selected = ref([]);
</script>

<template>
  <DataTable id="users-table" v-model="selected" :headers="headers" :data="users" />
</template>
```

> `id` is **required** and must be **unique and stable** across your app, because it is the key for persisted state and export filenames.

---

## Table modes

The props you pass choose which Vuetify table is rendered:

| Mode    | Trigger                            | Renders                 | Filtering / paging done by |
| ------- | ---------------------------------- | ----------------------- | -------------------------- |
| Client  | `data` only                        | `v-data-table`          | The plugin, in the browser |
| Virtual | `data` + `virtual`                 | `v-data-table-virtual`  | The plugin, in the browser |
| Server  | `api` (any truthy object)          | `v-data-table-server`   | **Your backend**           |

The virtual mode adds a footer with **Selected / Filtered / Total** counts and suits large in-memory lists.

---

## Component API

### Props

| Prop          | Type                 | Default | Description                                                                 |
| ------------- | -------------------- | ------- | --------------------------------------------------------------------------- |
| `id`          | `string`             | **required** | Unique, stable table id (persistence key and export filename prefix). |
| `headers`     | `ColumnDef<T>[]`     | `[]`    | Column definitions. See [`ColumnDef`](#column-definitions-columndef).      |
| `data`        | `T[]`                | `[]`    | Rows for client and virtual modes. Reactive: changes are picked up.        |
| `api`         | `object`             | -       | Turns on server mode. See [Server-side tables](#server-side-tables-api).  |
| `options`     | `object`             | `{}`    | Plugin options plus any Vuetify data-table prop. See [Table options](#table-options). |
| `hardFilters` | `HardFilter[]`       | `[]`    | Preset filter chips. See [Hard filters](#hard-filters).                    |
| `loading`     | `boolean`            | `false` | Shows the skeleton loader.                                                 |
| `virtual`     | `boolean`            | `false` | Uses `v-data-table-virtual` (client mode only).                            |
| `locale`      | `string`             | `"en"`  | Reserved. Not read yet; the language follows the vue-i18n global locale.  |
| `title`       | `string`             | `""`    | Reserved. Not rendered yet.                                                |
| `params`      | `object`             | `{}`    | Reserved. Not used yet.                                                    |

### `v-model`

Holds the selected rows (`showSelect` is on by default). It is passed through to the underlying Vuetify table, so `item-value`, `return-object` and `select-strategy` in `options` work the same way.

### Fallthrough attributes

`class`, `style` and other attributes go onto the wrapping `v-card`, for example `<DataTable class="mb-4" elevation="0" />`.

---

## Column definitions (`ColumnDef`)

`ColumnDef<T>` extends Vuetify's `DataTableHeader`, so every Vuetify header field works: `title`, `key`, `width`, `align`, `sortable`, `sortRaw`, `cellProps`, `headerProps`, `fixed`, and so on. The plugin adds these fields:

| Field             | Type                                         | Description |
| ----------------- | -------------------------------------------- | ----------- |
| `key`             | `string`                                     | Row property. Dot paths such as `"address.city"` are supported. |
| `value`           | `(item: T) => any`                           | Computes the displayed value. **Also used for print, CSV and PDF export.** |
| `cell`            | `({ value, item, internalItem, column }) => VNode \| Component \| string` | Custom cell rendering. See [Cell renderers](#cell-renderers). |
| `hidden`          | `boolean`                                    | Column starts hidden; users can turn it on in the Columns dialog. Hidden columns are not printed or exported. |
| `printable`       | `boolean`                                    | `false` leaves the column out of print, Excel, CSV and PDF (use this for action columns). |
| `excelCellFormat` | `string`                                     | Excel number format for the column, e.g. `"dd/mm/yyyy hh:mm:ss"` or `"#,##0.00"`. Excel then uses the **raw** value, not `value()`. |
| `advancedFilter`  | `AdvancedFilterConfig \| false`              | Filter config. `false` removes the column from the filter dialog. Leave it out to get a text field. |
| `lock`            | `boolean`                                    | Skips the plugin's cell slot, so the value renders exactly as Vuetify would. |

```ts
const headers: ColumnDef<Car>[] = [
  {
    title: "Date",
    key: "date",
    sortRaw: (a, b) => Date.parse(a.date) - Date.parse(b.date),
    excelCellFormat: "dd/mm/yyyy hh:mm:ss",
    value: (item) => (item.date ? new Date(item.date).toLocaleString() : "-"),
  },
  { title: "Engine", key: "engine", cell: ({ value }) => h("b", value) },
  { title: "Actions", key: "actions", sortable: false, printable: false, advancedFilter: false, cell: /* ... */ },
];
```

Empty values (`""`, `null`, `undefined`) render as `-`. `0` is shown as `0`.

---

## Advanced filters

The filter icon in the header opens a dialog with one field for every **visible** column whose `advancedFilter` is not `false`. Active filters appear as chips next to the icon (on wide tables) and as a count badge.

### Built-in components

| `component`    | Renders                     | Client-side matching |
| -------------- | --------------------------- | -------------------- |
| `"textfield"` (default) | `VTextField`       | Case-insensitive "contains" |
| `"select"`     | `VAutocomplete`             | Single value: "contains". `multiple: true`: case-insensitive "equals any" |
| `"number"`     | `VNumberInput`              | "Contains" on the string form |
| `"comparison"` | `VNumberInput` + operator select (`>`, `<`, `>=`, `<=`, `=`) | Numeric comparison |
| `"datepicker"` | `VDateInput`                | Inclusive day range (start 00:00:00 to end 23:59:59.999) |

`options` is bound straight to the field component, so any Vuetify prop or `on*` event handler works:

```ts
advancedFilter: {
  component: "select",
  options: {
    multiple: true,
    items: [
      { title: "Camaro", value: "Chevrolet Camaro" },
      { title: "Mustang", value: "Ford Mustang" },
    ],
  },
}
```

### Config fields

| Field               | Description |
| ------------------- | ----------- |
| `component`         | A built-in name (above) **or any Vue component** that supports `v-model` (and `v-model:comparison` if needed). Wrap it in `markRaw()`. |
| `options`           | Props and listeners for the component. For `datepicker`, `returnFormat` (moment format, default `DD-MM-YYYY`) sets the stored value's format. |
| `key`               | Filters on a different row property than the column's `key`. |
| `filterReturnValue` | `({ value }) => any`. On the client it transforms the **row** value before matching; in server mode it transforms the **filter** value before it is sent to the API. |
| `customFilterFn`    | `({ value, filterValue, filterComparison, header, item }) => boolean`. Replaces the built-in matching entirely (client modes). |
| `valueFormatter`    | `({ value }) => any`. Changes how the active-filter chip shows the value. |

```ts
// Filter on nested data with custom logic
advancedFilter: {
  component: "select",
  options: { items: ["engine_fail", "overheat", "burst"], multiple: true },
  customFilterFn: ({ value, filterValue }) =>
    !filterValue?.length ||
    value.some((a) => a.active === 1 && filterValue.includes(a.alarm)),
}
```

### Filter state shape

Stored filters (and the `advancedFilters` sent to the API) look like this:

```ts
{ [filterKey: string]: { value: any; comparison: ">" | "<" | ">=" | "<=" | "=" } }
```

Set a filter in code with [`updateAdvancedFilter`](#methods-events-and-hooks).

---

## Hard filters

Hard filters are preset chips shown in the header. Several can be active at the same time.

```ts
const hardFilters = [
  {
    text: "Mustangs",          // chip label (any VChip prop works: color, prependIcon, ...)
    value: "mustangs",         // stable id; the array index is used if you leave it out
    active: true,              // selected on first load
    args: { name: { value: "Mustang" } },   // client-side filters (same shape as advanced filters)
    query: { brand: "ford" },               // free-form payload for your server API
  },
  { text: "Trashed", value: "trashed", query: { trashed: true } },
];
```

- **Client and virtual modes:** the `args` of all active chips are merged with the advanced filters and applied to rows. Each `args` key must match a column's `key` (or its `advancedFilter.key`).
- **Not access control:** users can change or remove any filter in the browser. Enforce permissions and row limits on your backend.
- **Server mode:** `api.get` receives `hardFilters` as `{ [id]: <whole filter object> }`. Read `query` (or anything else you put there) on your side.

> Give every hard filter a `value`. Index-based ids break persisted selections when you reorder the array.

You can toggle chips in code with the `hardFilters:activate` / `hardFilters:deactivate` [hooks](#hooks).

---

## Server-side tables (`api`)

```ts
const api = {
  async get({ page, itemsPerPage, sortBy, search, advancedFilters, hardFilters, headers }) {
    const { data } = await axios.get("/api/cars", {
      params: { page, per_page: itemsPerPage, sort: sortBy, search, filters: advancedFilters },
    });
    return data; // e.g. { data: [...], total: 1234 }
  },

  // Optional: where to find rows and the total in the response (lodash paths)
  returnObjectAttributesMap: {
    data: "data",          // default "data"
    total: "meta.total",   // default "total"
  },
};
```

```vue
<DataTable id="cars" :headers="headers" :api="api" />
```

`get` is called with:

| Arg               | Description |
| ----------------- | ----------- |
| `page`            | 1-based page number |
| `itemsPerPage`    | Page size. **`-1` means "all rows"**: print and export use this, so support it on the backend. |
| `sortBy`          | Vuetify `SortItem[]`, `[{ key, order: "asc" \| "desc" }]` |
| `search`          | Global search string |
| `advancedFilters` | See [Filter state shape](#filter-state-shape) (after `filterReturnValue`) |
| `hardFilters`     | `{ [id]: HardFilter }` of the active chips |
| `headers`         | The currently visible columns, in display order |

The table reloads when paging, sorting, search, advanced filters or hard filters change. In server mode a **Refresh** button also appears.

---

## Table `options`

`options` is **merged** with the [global plugin options](#global-plugin-options) and then bound to the Vuetify table. Any `v-data-table` prop works here (`itemsPerPage`, `itemValue`, `density`, `hover`, `showExpand`, `selectStrategy`, `height`, ...). The plugin also reads these keys:

| Key                                  | Type          | Description |
| ------------------------------------ | ------------- | ----------- |
| `color`                              | `string`      | Accent colour (selection, hard filter chips). Default `"primary"`. |
| `showSelect`                         | `boolean`     | Default `true`. |
| `fixedHeader` / `fixedFooter`        | `boolean`     | Default `true`. |
| `header`                             | `object \| false` | Set to `false` (or `null`) to hide the whole header toolbar. |
| `header.components.toolbar`          | `Component`   | Extra component placed in the header after the filters. |
| `header.components.search` / `columns` / `download` / `refreshTable` / `options` / `hardFilters` | `Component` | Replaces that built-in header part. |
| `header.export.buttons`              | `object`      | Props merged into the Print / Excel / CSV / PDF menu items, e.g. `{ disabled: true }`. |
| `globalButtons`                      | `object[]`    | Extra `v-list-item` entries in the "More" menu, e.g. `{ title, prependIcon, onClick }`. |
| `expandedRowRenderer`                | `Component`   | Renders the expanded row (use with `showExpand: true`). Receives `params: { columns, item }`. |
| `advancedFilters.onMounted`          | `() => any`   | Runs when the filter dialog's fields mount (e.g. to load select items lazily). |

```ts
import MyExpanded from "./MyExpanded.vue";
import MyToolbar from "./MyToolbar.vue";

const options = {
  itemsPerPage: 25,
  showExpand: true,
  expandedRowRenderer: markRaw(MyExpanded),
  header: {
    components: { toolbar: markRaw(MyToolbar) },
    export: { buttons: { disabled: false } },
  },
  globalButtons: [{ title: "Import", prependIcon: "mdi-upload", onClick: openImport }],
};
```

> Always wrap components passed through `options` or `headers` in `markRaw()`, so Vue does not make them reactive.

---

## Cell renderers

`cell` can return a VNode (`h(...)`), a component, a string or a number.

```ts
import { h } from "vue";
import { VChip } from "vuetify/components";
import { useCellRendererFrameworks } from "@ianicdev/datatables2";

const { DTLink, DTButton, DTActionButtons } = useCellRendererFrameworks();
```

| Renderer          | Props                         | Renders |
| ----------------- | ----------------------------- | ------- |
| `DTLink`          | `options: { text, to?, href?, class?, ... }` | `RouterLink` when `to` is set, otherwise `<a>` |
| `DTButton`        | `options: VBtn props`         | `v-btn` |
| `DTActionButtons` | `buttons: VListItem props[]`  | A "⋮" button that opens a menu of actions |

An `href` must be relative or use `http(s):`, `mailto:` or `tel:`. Any other URL, such as `javascript:`, is dropped.

```ts
{
  title: "Name",
  key: "name",
  cell: ({ value }) => h(DTLink, { options: { text: value, to: `/cars/${value}` } }),
},
{
  title: "Status",
  key: "status",
  cell: ({ value }) => h(VChip, { color: value === "ok" ? "success" : "error", size: "small" }, () => value),
},
{
  title: "Actions",
  key: "actions",
  sortable: false,
  printable: false,
  advancedFilter: false,
  cell: ({ item }) =>
    h(DTActionButtons, {
      buttons: [
        { title: "Edit", prependIcon: "mdi-pencil", onClick: () => edit(item) },
        { title: "Delete", prependIcon: "mdi-delete", class: "text-error", onClick: () => remove(item) },
      ],
    }),
},
```

---

## Methods, events and hooks

Get a template ref to the table:

```vue
<script setup lang="ts">
const table = ref();
</script>

<template>
  <DataTable id="cars" ref="table" ... @refresh-table="onRefresh" @refetch-data="onRefetch" />
</template>
```

### Exposed methods

| Method | Description |
| ------ | ----------- |
| `refreshTable(userOptions?)` | Remounts the table from its persisted state. |
| `refetchData(userOptions?)` | **Server mode:** calls `api.get` again and keeps the current page, sort and search. A forced `state` is sent in one request and becomes the table's new state; later calls without it keep the current state. |
| `updateAdvancedFilter(key, value, comparison = "=")` | Sets an advanced filter in code and applies it, on this table only. |
| `triggerHook(name, payload)` | Calls a registered [hook](#hooks). |

`userOptions` lets you force state when refreshing:

| Key       | Shape | Notes |
| --------- | ----- | ----- |
| `state`   | `{ page?, itemsPerPage?, sortBy?, search? }` | Keys you leave out keep their current value. |
| `columns` | `{ selected?: string[], sorted?: string[] }` | Unknown keys are ignored. Without `sorted` the current order stays; columns missing from `sorted` go after the listed ones. |

```ts
table.value.refetchData({
  state: { page: 1, itemsPerPage: 50, sortBy: [{ key: "date", order: "desc" }], search: "" },
  columns: { selected: ["name", "date"], sorted: ["date", "name"] },
});

table.value.updateAdvancedFilter("engine", "V8");
table.value.updateAdvancedFilter("horsepower", 300, ">=");
```

### Events

| Event           | When |
| --------------- | ---- |
| `refresh-table` | `refreshTable()` ran (including after "Clear Table Data"). |
| `refetch-data`  | `refetchData()` ran (including the header's Refresh button). |

### Hooks

| Hook name                | Payload             | Effect |
| ------------------------ | ------------------- | ------ |
| `hardFilters:activate`   | hard filter id      | Selects the chip |
| `hardFilters:deactivate` | hard filter id      | Deselects the chip |

```ts
table.value.triggerHook("hardFilters:activate", "trashed");
```

---

## State persistence

Each table's state (search, advanced filters, hard filters, selected and ordered columns, page, page size, sorting) is saved in `localStorage`:

| Key                    | Content |
| ---------------------- | ------- |
| `datatables-state`     | Array of per-table state objects, keyed by table `id` |
| `datatables-state-v`   | Schema version. A version mismatch clears all saved state. |

- Saved state is **dropped automatically when a table's `headers` change**. The hash comes from `JSON.stringify(headers)`, so changes that only touch functions (`value`, `cell`, ...) do **not** reset it.
- Users can reset state themselves with **More → Clear Table Data**, choosing any of search, advanced filters, hard filters and options.

---

## Export and print

Under **More** (and the Download button on wide tables):

| Action | Output | Notes |
| ------ | ------ | ----- |
| Print  | Browser print dialog (print-js) | Uses `value()` where set. HTML is printed as text. |
| Excel  | `<id>_<YYYY-MM-DD>.xlsx` | Uses `excelCellFormat` and the raw value where set, otherwise `value()`. Column widths are sized automatically. |
| CSV    | `<id>_<YYYY-MM-DD>.csv`  | Uses `value()`. Arrays are joined with `, ` and objects are JSON-encoded. Text starting with `=`, `+`, `-`, `@`, `\|` or `%` gets a leading `'` so it can't run as a formula. |
| PDF    | `<id>_<YYYY-MM-DD>.pdf`  | **One page per row**, laid out as label/value pairs |

- Exports use **all filtered rows**, not just the current page.
- Exports use **only the columns the user has enabled**, in the order set in the Columns dialog. Columns with `printable: false` are always left out.
- In server mode they call `api.get` with `itemsPerPage: -1`.

---

## Internationalisation

All strings are read from `$datatables.*` in your vue-i18n instance, and the active language follows `i18n.global.locale`.

Bundled locales: `en`, `el`, `de`, `pt`.

```ts
import { en, el, de, pt } from "@ianicdev/datatables2/locale";
```

To add a language or override strings, provide the same keys yourself:

```ts
messages: {
  fr: {
    $datatables: {
      ...en, // fallback for anything you don't translate
      search: "Rechercher",
      advancedFilters: "Filtres avancés",
      cancel: "Annuler",
      submit: "Valider",
      // see lib/locale/en.js for the full key list
    },
  },
}
```

---

## Global plugin options

The second argument to `app.use(DataTables, ...)` sets defaults for every table. It is deep-merged with the built-in defaults:

```ts
app.use(DataTables, {
  options: {
    // default table options (same keys as the `options` prop)
    color: "primary",
    fixedHeader: true,
    fixedFooter: true,
    showSelect: true,
  },
  header: {
    icons: {
      advancedFilters: "mdi-filter-variant",
      search: "mdi-magnify",
      columns: "mdi-view-column-outline",
      download: "mdi-tray-arrow-down",
      refresh: "mdi-refresh",
      options: "mdi-dots-vertical",
      print: "mdi-printer",
      close: "mdi-close",
      excel: "mdi-file-excel",
      csv: "mdi-file-delimited",
      pdf: "mdi-file-pdf-box",
      drag: "mdi-drag-vertical",
      eraser: "mdi-eraser-variant",
    },
  },
});
```

The `options` prop on a table takes precedence over these defaults.

---

## TypeScript

```ts
import type {
  ColumnDef,
  AdvancedFilterConfig,
  BaseAdvancedFilter,
  BuiltInAdvancedFiltersComponent,
} from "@ianicdev/datatables2";
```

`ColumnDef<T>` types `value`, `cell` and `customFilterFn` against your row type, and types `advancedFilter.options` against the chosen built-in component's Vuetify props.

The types are **hand-written** in [`lib/index.d.ts`](lib/index.d.ts). Update that file whenever the public API changes.

---

## Developing this plugin

```bash
npm install
npm run dev          # docs, live examples and playground on http://localhost:3000
npm run lint         # eslint --fix
npm run type-check   # vue-tsc
npm run build        # type-check + library build into dist/
npm run update       # interactive dependency upgrades
```

### Project layout

```
lib/                       # Published types and locale files (hand-maintained)
  index.d.ts               #   Public TypeScript API
  locale/{en,el,de,pt}.js  #   Translations (exported as ./locale)
src/
  plugins/dataTables.js    # LIBRARY ENTRY: install() + useCellRendererFrameworks export
  components/datatables/
    index.vue              # <DataTable>: props, exposed methods
    Blueprint.vue          # Card shell, state bootstrap, chooses the table mode
    Table.vue / TableServer.vue / TableVirtual.vue
    header/                # Search, AdvancedFilters, HardFilters, Columns, Download, Options, ...
    cellRendererFrameworks/# DTLink, DTButton, DTActionButtons
  composables/             # Filtering, state, export (Excel/CSV/PDF), print
  stores/                  # Pinia: per-table state, hooks registry
  # --- Docs app (not shipped) ---
  pages/                   # One docs page per topic (file-based routes)
  examples/                # Live example SFCs shown on the pages; their source is shown too
    playground/Playground.vue  # Kitchen-sink table at /playground
  components/docs/         # DocsPage, DocsHeading, DocsAlert, DocsExample, DocsDebugPanel, DocsCode, DocsPropsTable, DocsSearch, DocsSettings
  docs/                    # Docs nav, snippets, debug helpers
```

### Docs app

`npm run dev` serves the documentation, in the style of the Vuetify docs: grouped navigation, search (`Ctrl K`), page contents, and light / dark / system theme. Each page has live examples. On every example's toolbar:

- **Source** (`</>`) shows the example's real source (imported with `?raw`).
- **Debug** (bug icon) opens a panel with a log of state changes, events and API calls, the table's live Pinia state, its `localStorage` entry and the registered hooks. It can also reset that table's saved state.
- **Remount** (refresh icon) mounts the example again from its saved state.

The **Settings** drawer (cog icon) has the theme (saved in `localStorage["docs-theme"]`), the table language (switches vue-i18n and Vuetify together), a switch that opens every debug panel, and a button that clears the saved state of all tables. The sidebar shows the version from `package.json`, and `/changelog` renders [`CHANGELOG.md`](CHANGELOG.md). Examples import `@ianicdev/datatables2` like a host app would; `vite.config.mts` points that name at `src/`. To add an example, see the "Debugging" page (`/debugging`).

### Testing inside a host project before publishing

```bash
# in this repo
npm run build
npm link

# in the host project
npm link @ianicdev/datatables2
```

Or use `npm pack` and install the resulting `.tgz`.

When the package is linked, make sure the host resolves **one** copy of the shared libraries. Otherwise Pinia, Vuetify and i18n injections will fail:

```ts
// host vite.config.ts
export default defineConfig({
  resolve: { dedupe: ["vue", "vuetify", "pinia", "vue-i18n", "@vueuse/core"] },
});
```

---

## Releasing

1. Update `lib/index.d.ts` and `lib/locale/*` if the public API or strings changed.
2. Move the `Unreleased` entries in [`CHANGELOG.md`](CHANGELOG.md) under the new version.
3. Bump the version: `npm version patch|minor|major`.
4. Build: `npm run build`. This must pass type-checking.
5. Publish: `npm publish` (the package is public on the npm registry).
6. Push the commit and tag: `git push --follow-tags`.

Only `dist/` and `lib/` are published (see `files` in `package.json`).

---

## Known limitations and gotchas

- **Table `id` must be unique.** Two mounted tables with the same `id` share and overwrite each other's state.
- **Hooks are global.** The hooks registry is one Pinia store, so with several tables on a page that use hard filters, the most recently mounted table owns `hardFilters:*` hooks.
- **`refreshTable()` stops after 99 calls** per component instance (a guard against remount loops).
- **The date filter on client tables** turns the stored string back into a date with `new Date(...)`. Use an ISO-like `returnFormat` (e.g. `YYYY-MM-DD`). Formats such as `DD/MM/YYYY` can be misread as month-first.
- **Client-side filtering** handles dot paths (`a.b.c`) but not array indexes (`items[0].name`) in filter keys. Use `customFilterFn` for those.
- **`advancedFilters.onMounted`**: if you set `options.advancedFilters`, include an `onMounted` function.
- **`locale`, `title`, `params` props** are accepted but not used yet.
- **The `<DataTable>` component is not typed in templates** (no `GlobalComponents` augmentation is shipped).

---

## License

[MIT](LICENSE.md) © Ianic
