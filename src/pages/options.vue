<script setup lang="ts">
  import { globalOptionsSnippet, themeSnippet } from "@/docs/snippets";
  import carDetailsCode from "@/examples/options/CarDetails.vue?raw";
  import ExpandedRows from "@/examples/options/ExpandedRows.vue";
  import expandedRowsCode from "@/examples/options/ExpandedRows.vue?raw";
  import headerToolbarCode from "@/examples/options/HeaderToolbar.vue?raw";
  import NoHeader from "@/examples/options/NoHeader.vue";
  import noHeaderCode from "@/examples/options/NoHeader.vue?raw";

  const optionKeys = [
    ["`color`", "`string`", "Accent colour (selection, hard filter chips). Default `\"primary\"`."],
    ["`showSelect`", "`boolean`", "Default `true`."],
    ["`fixedHeader` / `fixedFooter`", "`boolean`", "Default `true`."],
    ["`header`", "`object | false`", "`false` (or `null`) hides the whole header toolbar."],
    ["`header.components.toolbar`", "`Component`", "Extra component in the header, after the filters."],
    ["`header.components.search` / `columns` / `download` / `refreshTable` / `options` / `hardFilters`", "`Component`", "Replaces that built-in header part."],
    ["`header.export.buttons`", "`object`", "Props merged into the Print / Excel / CSV / PDF menu items, e.g. `{ disabled: true }`."],
    ["`globalButtons`", "`object[]`", "Extra `v-list-item` entries in the More menu: `{ title, prependIcon, onClick }`."],
    ["`expandedRowRenderer`", "`Component`", "Renders the expanded row (with `showExpand: true`). Receives `params: { columns, item }`."],
    ["`advancedFilters.onMounted`", "`() => any`", "Runs when the filter dialog's fields mount (e.g. to load select items lazily)."],
  ];
</script>

<template>
  <DocsPage
    lead="`options` is merged with the global plugin options and bound to the Vuetify table, so any `v-data-table` prop works (`itemsPerPage`, `itemValue`, `density`, `hover`, `height`...). The plugin also reads these keys:"
    title="Table options"
  >
    <DocsPropsTable :headers="['Key', 'Type', 'Description']" :rows="optionKeys" />

    <v-alert class="mb-8" density="compact" type="info" variant="tonal">
      Wrap every component you pass through <code>options</code> or <code>headers</code> in <code>markRaw()</code>.
      Attributes such as <code>class</code>, <code>elevation</code> or <code>border</code> on <code>&lt;DataTable&gt;</code> go onto the wrapping <code>v-card</code>.
    </v-alert>

    <DocsExample
      :code="expandedRowsCode"
      :component="ExpandedRows"
      file-name="ExpandedRows.vue"
      :files="[
        { label: 'CarDetails.vue', code: carDetailsCode },
        { label: 'HeaderToolbar.vue', code: headerToolbarCode },
      ]"
      table-id="docs-options-expanded"
      title="Expanded rows, toolbar and global buttons"
    >
      Expand a row with the chevron. The custom buttons are in the header's ⋮ menu.
    </DocsExample>

    <DocsExample
      :code="noHeaderCode"
      :component="NoHeader"
      file-name="NoHeader.vue"
      table-id="docs-options-no-header"
      title="Without the header"
    >
      <code>header: false</code> with no selection, compact density and a custom colour.
    </DocsExample>

    <h2 id="dark-theme">Dark theme</h2>

    <p>
      There is no table option for it: the table follows your app's Vuetify theme. Switch it with the theme button in the top bar
      to see these examples in dark mode. In your app, change the theme with Vuetify:
    </p>

    <DocsCode class="mb-4" :code="themeSnippet" label="theme" />

    <h2 id="global">Global plugin options</h2>

    <p>
      The second argument to <code>app.use(DataTables, ...)</code> sets defaults for every table and is deep-merged with the built-in
      defaults. The <code>options</code> prop of a table wins over them.
    </p>

    <DocsCode :code="globalOptionsSnippet" label="main.ts" />
  </DocsPage>
</template>
