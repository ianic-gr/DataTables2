<script setup lang="ts">
  import HardFilters from "@/examples/hard-filters/HardFilters.vue";
  import hardFiltersCode from "@/examples/hard-filters/HardFilters.vue?raw";

  const fields = [
    ["`text`", "Chip label. Any other `VChip` prop works too (`color`, `prependIcon`...)."],
    ["`value`", "Stable id. The array index is used if you leave it out."],
    ["`active`", "Selected on first load (when nothing is saved yet)."],
    ["`args`", "Client-side filters, same shape as advanced filters. Each key must match a column `key` or its `advancedFilter.key`."],
    ["`query`", "Free-form payload for your server API."],
  ];
</script>

<template>
  <DocsPage lead="Preset filter chips in the header. Several can be active at the same time." title="Hard filters">
    <DocsPropsTable :headers="['Field', 'Description']" :rows="fields" />

    <DocsExample
      :code="hardFiltersCode"
      :component="HardFilters"
      file-name="HardFilters.vue"
      table-id="docs-hard-filters"
      title="Hard filter chips"
    >
      Toggle the chips in the header or with the buttons. Open <strong>Debug → Hooks</strong> to see the registered hooks.
    </DocsExample>

    <h2 id="modes">Client vs. server</h2>

    <ul>
      <li>
        <strong>Client and virtual modes:</strong> the <code>args</code> of every active chip are merged with the advanced filters
        and applied to the rows.
      </li>

      <li>
        <strong>Server mode:</strong> <code>api.get</code> receives <code>hardFilters</code> as <code>{ [id]: wholeFilterObject }</code>. Read
        <code>query</code> (or anything else you put there) on your side. See <router-link to="/methods">Methods</router-link> for a server example.
      </li>
    </ul>

    <v-alert class="mt-4" density="compact" type="warning" variant="tonal">
      Give every hard filter a <code>value</code>: index-based ids break saved selections when you reorder the array. Hooks are
      global, so with several hard-filter tables on one page the most recently mounted one owns <code>hardFilters:*</code>.
    </v-alert>
  </DocsPage>
</template>
