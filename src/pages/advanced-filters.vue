<script setup lang="ts">
  import { filterStateSnippet } from "@/docs/snippets";
  import BuiltInFilters from "@/examples/filters/BuiltInFilters.vue";
  import builtInFiltersCode from "@/examples/filters/BuiltInFilters.vue?raw";
  import CustomFilterComponent from "@/examples/filters/CustomFilterComponent.vue";
  import customFilterComponentCode from "@/examples/filters/CustomFilterComponent.vue?raw";
  import FilterCallbacks from "@/examples/filters/FilterCallbacks.vue";
  import filterCallbacksCode from "@/examples/filters/FilterCallbacks.vue?raw";
  import statusFilterCode from "@/examples/filters/StatusFilter.vue?raw";

  const components = [
    ["`\"textfield\"` (default)", "`VTextField`", "Case-insensitive \"contains\""],
    ["`\"select\"`", "`VAutocomplete`", "Single value: \"contains\". `multiple: true`: case-insensitive \"equals any\""],
    ["`\"number\"`", "`VNumberInput`", "\"Contains\" on the string form"],
    ["`\"comparison\"`", "`VNumberInput` + operator select", "Numeric `>`, `<`, `>=`, `<=`, `=`"],
    ["`\"datepicker\"`", "`VDateInput`", "Inclusive day range (00:00:00 to 23:59:59.999)"],
  ];

  const configFields = [
    ["`component`", "A built-in name or any Vue component with `v-model` (and `v-model:comparison` if needed). Wrap it in `markRaw()`."],
    ["`options`", "Bound to the field component: any Vuetify prop or `on*` listener. For `datepicker`, `returnFormat` (moment format, default `DD-MM-YYYY`) sets the stored format."],
    ["`key`", "Filter on a different row property than the column's `key`."],
    ["`filterReturnValue`", "`({ value }) => any`. Client: transforms the row value before matching. Server: transforms the filter value before it is sent."],
    ["`customFilterFn`", "`({ value, filterValue, filterComparison, header, item }) => boolean`. Replaces the built-in matching (client modes)."],
    ["`valueFormatter`", "`({ value }) => any`. How the active-filter chip shows the value."],
  ];
</script>

<template>
  <DocsPage
    lead="The filter icon in the header opens a dialog with one field for every visible column whose `advancedFilter` is not `false`. Active filters show as chips (on wide tables) and as a count badge."
    title="Advanced filters"
  >
    <DocsHeading id="built-in">Built-in components</DocsHeading>
    <DocsPropsTable :headers="['component', 'Renders', 'Client-side matching']" :rows="components" />

    <DocsExample
      :code="builtInFiltersCode"
      :component="BuiltInFilters"
      file-name="BuiltInFilters.vue"
      table-id="docs-filters-builtin"
      title="Built-in filter components"
    >
      Open the filter dialog, set some fields and submit. The debug log shows the saved <code>advancedFilters</code> query.
    </DocsExample>

    <DocsHeading id="config">Config fields</DocsHeading>
    <DocsPropsTable :headers="['Field', 'Description']" :rows="configFields" />

    <DocsExample
      :code="filterCallbacksCode"
      :component="FilterCallbacks"
      file-name="FilterCallbacks.vue"
      table-id="docs-filters-callbacks"
      title="key, filterReturnValue, customFilterFn, valueFormatter"
    >
      The Tags filter keeps rows that have <em>all</em> the picked tags, which the built-in matching cannot do on arrays.
    </DocsExample>

    <DocsExample
      :code="customFilterComponentCode"
      :component="CustomFilterComponent"
      file-name="CustomFilterComponent.vue"
      :files="[{ label: 'StatusFilter.vue', code: statusFilterCode }]"
      table-id="docs-filters-custom"
      title="Custom filter component"
    >
      The dialog binds <code>v-model</code>, <code>v-model:comparison</code>, <code>label</code>, <code>variant</code>, <code>clearable</code>
      and everything in <code>options</code> to your component.
    </DocsExample>

    <DocsHeading id="state-shape">Filter state shape</DocsHeading>
    <DocsCode :code="filterStateSnippet" label="types" />
    <p class="mt-4">Set a filter in code with <router-link to="/methods">updateAdvancedFilter</router-link>.</p>

    <DocsAlert type="warning">
      Client-side filtering follows dot paths (<code>a.b.c</code>) but not array indexes (<code>items[0].name</code>). Use
      <code>customFilterFn</code> for those. A filter value of <code>0</code> is treated as empty.
    </DocsAlert>
  </DocsPage>
</template>
