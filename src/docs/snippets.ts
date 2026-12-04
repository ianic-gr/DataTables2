/**
 * docs/snippets.ts
 *
 * Static code shown in the docs pages. Kept out of the .vue files because SFC
 * <script> blocks cannot contain literal "<script>" / "<template>" strings.
 */

export const installSnippet = "npm install @ianicdev/datatables2";

export const setupSnippet = `// main.ts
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
    // Table strings MUST live under the \`$datatables\` key
    en: { $datatables: en },
    el: { $datatables: el },
    de: { $datatables: de },
    pt: { $datatables: pt },
  },
});

createApp(App)
  .use(vuetify)
  .use(createPinia())
  .use(i18n)
  .use(DataTables, { options: { color: "primary" } })
  .mount("#app");`;

export const dedupeSnippet = `// host vite.config.ts (when the package is npm-linked)
export default defineConfig({
  resolve: { dedupe: ["vue", "vuetify", "pinia", "vue-i18n", "@vueuse/core"] },
});`;

export const filterStateSnippet = `// Saved advanced filters, hard filter args, and what api.get receives
{
  [filterKey: string]: {
    value: any;
    comparison: ">" | "<" | ">=" | "<=" | "=";
  }
}`;

export const apiSnippet = `const api = {
  async get({ page, itemsPerPage, sortBy, search, advancedFilters, hardFilters, headers }) {
    const { data } = await axios.get("/api/cars", {
      params: { page, per_page: itemsPerPage, sort: sortBy, search, filters: advancedFilters },
    });
    return data; // e.g. { data: [...], meta: { total: 1234 } }
  },

  // Optional: lodash paths to the rows and the total in the response
  returnObjectAttributesMap: {
    data: "data",        // default "data"
    total: "meta.total", // default "total"
  },
};`;

export const methodsSnippet = `const table = ref();

// Server mode: call api.get again, keep page, sort and search
table.value.refetchData();

// Force some state, then refetch / remount
table.value.refetchData({ state: { page: 1, sortBy: [{ key: "date", order: "desc" }] } });
table.value.refreshTable({ columns: { selected: ["name", "date"], sorted: ["date", "name"] } });

// Set a filter in code
table.value.updateAdvancedFilter("engine", "V8");
table.value.updateAdvancedFilter("horsepower", 300, ">=");

// Toggle hard filter chips
table.value.triggerHook("hardFilters:activate", "trashed");`;

export const storageSnippet = `// localStorage["datatables-state"]: one entry per table id
[
  {
    "id": "users-table",
    "search": { "query": "" },
    "advancedFilters": { "query": { "engine": { "value": "V8", "comparison": "=" } } },
    "hardFilters": { "query": { "trashed": { "text": "Trashed", "value": "trashed" } } },
    "options": {
      "hash": "<sha-256 of JSON.stringify(headers)>",
      "columns": { "selected": ["name", "engine"], "sorted": ["id", "name", "engine"] },
      "state": { "page": 1, "itemsPerPage": 10, "sortBy": [] }
    }
  }
]
// localStorage["datatables-state-v"]: schema version, a mismatch clears everything`;

export const customLocaleSnippet = `import { en } from "@ianicdev/datatables2/locale";

const i18n = createI18n({
  legacy: false,
  locale: "fr",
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
  },
});`;

export const globalOptionsSnippet = `app.use(DataTables, {
  options: {
    // defaults for every table (same keys as the \`options\` prop)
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
});`;

export const docsLogSnippet = `import { useDocsLog } from "@/docs/useDocsLog"; // docs:hide

const log = useDocsLog(); // docs:hide

const api = {
  async get(params) {
    log("api.get", params, "api"); // docs:hide
    return fetchCars(params);
  },
};`;

export const addPageSnippet = `// 1. src/examples/<topic>/MyExample.vue   (a normal SFC with one <DataTable id="docs-my-example">)
// 2. src/pages/<topic>.vue
import MyExample from "@/examples/<topic>/MyExample.vue";
import myExampleCode from "@/examples/<topic>/MyExample.vue?raw";

// in the template:
// <DocsExample title="My example" table-id="docs-my-example" :component="MyExample" :code="myExampleCode" file-name="MyExample.vue">
//   Description shown above the table.
// </DocsExample>

// 3. add the page to src/docs/nav.ts`;

export const nuxtInstallSnippet = `npm install @ianicdev/datatables2 vuetify @mdi/font moment @vueuse/core
npx nuxi module add pinia      # @pinia/nuxt
npx nuxi module add i18n       # @nuxtjs/i18n`;

export const nuxtConfigSnippet = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@nuxtjs/i18n"],

  css: [
    "@mdi/font/css/materialdesignicons.css",
    "@ianicdev/datatables2/styles.css",
  ],

  build: {
    transpile: ["vuetify"],
  },

  i18n: {
    defaultLocale: "en",
    // vue-i18n options, including the $datatables messages
    vueI18n: "./i18n.config.ts",
  },
});`;

export const nuxtI18nSnippet = `// i18n/i18n.config.ts  (@nuxtjs/i18n v9+ resolves vueI18n from the i18n/ folder)
import { en, el, de, pt } from "@ianicdev/datatables2/locale";

export default defineI18nConfig(() => ({
  legacy: false, // Composition API mode is required
  locale: "en",
  fallbackLocale: "en",
  messages: {
    // Table strings MUST live under the \`$datatables\` key
    en: { $datatables: en },
    el: { $datatables: el },
    de: { $datatables: de },
    pt: { $datatables: pt },
  },
}));`;

export const nuxtVuetifySnippet = `// plugins/vuetify.ts
import "vuetify/styles";
import { createVuetify } from "vuetify";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createVuetify({ ssr: true }));
});`;

export const nuxtPluginSnippet = `// plugins/datatables.client.ts  (".client": the table only runs in the browser)
import DataTables from "@ianicdev/datatables2";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(DataTables, {
    options: { color: "primary" }, // optional global options
  });
});`;

export const nuxtUsageSnippet = `<!-- pages/users.vue -->
<script setup lang="ts">
import type { ColumnDef } from "@ianicdev/datatables2";

type User = { id: number; name: string; email: string };

const headers: ColumnDef<User>[] = [
  { title: "Name", key: "name" },
  { title: "Email", key: "email" },
];

// Fetching on the server is fine: only the table itself is client-only
const { data: users } = await useFetch<User[]>("/api/users", { default: () => [] });
</script>

<template>
  <ClientOnly>
    <DataTable id="users-table" :headers="headers" :data="users" />

    <template #fallback>
      <v-skeleton-loader type="table" />
    </template>
  </ClientOnly>
</template>`;

export const nuxtDedupeSnippet = `// nuxt.config.ts: only when the package is npm-linked
export default defineNuxtConfig({
  vite: {
    resolve: { dedupe: ["vue", "vuetify", "pinia", "vue-i18n", "@vueuse/core"] },
  },
});`;

export const themeSnippet = `// plugins/vuetify.ts: "system" follows the OS setting
createVuetify({ theme: { defaultTheme: "system" } });

// anywhere in a component
import { useTheme } from "vuetify";

const theme = useTheme();
theme.change("dark"); // "light" | "dark" | "system"
theme.toggle();       // light <-> dark`;
