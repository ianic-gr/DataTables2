<script setup lang="ts">
  import { addPageSnippet, dedupeSnippet, docsLogSnippet } from "@/docs/snippets";
  import { useDocsStore } from "@/stores/docsStore";

  const docsStore = useDocsStore();

  const panelTabs = [
    ["Log", "State changes (`state`), table events (`event`), API calls (`api`) and docs actions (`log`). Click an entry to see its payload."],
    ["Store state", "The table's live entry in the `datatables` Pinia store."],
    ["localStorage", "The table's saved entry in `datatables-state`, plus the schema version. Refreshed every second."],
    ["Hooks", "Hook names registered in the global `datatablesHooks` store."],
  ];

  const panelActions = [
    ["Remount", "Unmounts and mounts the example again. It restores from saved state, like a page reload."],
    ["Reset saved state", "Removes this table from `datatables-state` and remounts it, so it starts from its defaults."],
    ["Copy state", "Copies the store state as JSON, e.g. for a bug report."],
    ["Clear log", "Empties the log."],
  ];

  const stores = [
    ["`datatables`", "`tables`: one `TableState` per mounted table id."],
    ["`datatablesHooks`", "`hooks`: registered hook functions, shared by every table."],
    ["`docs`", "Docs app only: the theme, the debug switch and the logs."],
  ];

  const problems = [
    ["Table renders nothing", "`id` missing, or Pinia / vue-i18n / Vuetify not installed in the host app. Check the console for injection errors."],
    ["Labels show `$datatables.xxx`", "The locale messages are not under the `$datatables` key, or i18n is not in Composition API mode (`legacy: false`)."],
    ["Filters / columns come back after a reload", "That is persisted state. Use Reset saved state here, or More → Clear Table Data in the table."],
    ["Two tables share filters", "Same `id`, or `updateAdvancedFilter` called with several tables mounted (it is broadcast to all of them)."],
    ["Date filter misses rows", "Use an ISO-like `returnFormat` such as `YYYY-MM-DD`; `DD/MM/YYYY` can be read month-first."],
    ["Errors from Pinia/Vuetify when npm-linked", "The host loads two copies of a shared library. Dedupe them (below)."],
  ];
</script>

<template>
  <DocsPage
    lead="Tools in these docs for seeing what a table is doing, and fixes for common problems."
    title="Debugging"
  >
    <DocsHeading id="switch">The debug setting</DocsHeading>

    <p>
      <strong>Open debug panels</strong> in Settings (cog icon in the top bar) opens the debug panel of every example and is remembered between visits
      (<code>localStorage["docs-debug"]</code>). Each example also has its own debug button (<v-icon icon="mdi-bug-outline" size="small" />).
    </p>

    <v-switch
      v-model="docsStore.debug"
      color="primary"
      hide-details
      inset
      label="Debug panels open on every example"
    />

    <DocsHeading id="panel">The debug panel</DocsHeading>
    <DocsPropsTable :headers="['Tab', 'Shows']" :rows="panelTabs" />
    <DocsPropsTable :headers="['Action', 'Does']" :rows="panelActions" />

    <DocsHeading id="logging">Logging from an example</DocsHeading>

    <p>
      State changes are logged automatically. To log your own events or API calls, use <code>useDocsLog()</code> and mark the lines
      with <code>docs:hide</code>; they are left out of the code shown on the page.
    </p>

    <DocsCode :code="docsLogSnippet" label="example" />

    <DocsHeading id="devtools">Vue Devtools</DocsHeading>
    <p>The same data is in the Pinia tab of Vue Devtools:</p>
    <DocsPropsTable :headers="['Store', 'Holds']" :rows="stores" />

    <DocsHeading id="problems">Common problems</DocsHeading>
    <DocsPropsTable :headers="['Symptom', 'Likely cause']" :rows="problems" />
    <DocsCode :code="dedupeSnippet" label="vite.config.ts" />

    <DocsHeading id="add-example">Adding an example page</DocsHeading>
    <DocsCode :code="addPageSnippet" label="steps" />
  </DocsPage>
</template>
