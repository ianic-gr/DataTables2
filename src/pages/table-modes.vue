<script setup lang="ts">
  import { apiSnippet } from "@/docs/snippets";
  import mockApiCode from "@/examples/data/mockApi.ts?raw";
  import ClientMode from "@/examples/modes/ClientMode.vue";
  import clientModeCode from "@/examples/modes/ClientMode.vue?raw";
  import ServerMode from "@/examples/modes/ServerMode.vue";
  import serverModeCode from "@/examples/modes/ServerMode.vue?raw";
  import VirtualMode from "@/examples/modes/VirtualMode.vue";
  import virtualModeCode from "@/examples/modes/VirtualMode.vue?raw";

  const modes = [
    ["Client", "`data` only", "`v-data-table`", "The plugin, in the browser"],
    ["Virtual", "`data` + `virtual`", "`v-data-table-virtual`", "The plugin, in the browser"],
    ["Server", "`api` (any truthy object)", "`v-data-table-server`", "Your backend"],
  ];

  const apiArgs = [
    ["`page`", "1-based page number"],
    ["`itemsPerPage`", "Page size. `-1` means all rows: print and export use it, so support it on the backend."],
    ["`sortBy`", "Vuetify `SortItem[]`: `[{ key, order: \"asc\" | \"desc\" }]`"],
    ["`search`", "Global search string"],
    ["`advancedFilters`", "`{ [key]: { value, comparison } }`, after `filterReturnValue`"],
    ["`hardFilters`", "`{ [id]: HardFilter }` of the active chips"],
    ["`headers`", "The visible columns, in display order"],
  ];
</script>

<template>
  <DocsPage lead="The props you pass choose which Vuetify table is rendered." title="Table modes">
    <DocsPropsTable :headers="['Mode', 'Trigger', 'Renders', 'Filtering / paging done by']" :rows="modes" />

    <DocsHeading id="client">Client</DocsHeading>

    <DocsExample
      :code="clientModeCode"
      :component="ClientMode"
      file-name="ClientMode.vue"
      table-id="docs-mode-client"
      title="Client mode"
    >
      Pass <code>data</code>. Search, advanced filters, hard filters, sorting and paging all run in the browser. Changes to
      <code>data</code> are picked up.
    </DocsExample>

    <DocsHeading id="virtual">Virtual</DocsHeading>

    <DocsExample
      :code="virtualModeCode"
      :component="VirtualMode"
      file-name="VirtualMode.vue"
      table-id="docs-mode-virtual"
      title="Virtual mode"
    >
      Add <code>virtual</code> for large in-memory lists. There is no paging: rows render as you scroll. The footer shows
      <strong>Selected / Filtered / Total</strong> counts. Set a <code>height</code> in <code>options</code>.
    </DocsExample>

    <DocsHeading id="server">Server</DocsHeading>

    <DocsExample
      :code="serverModeCode"
      :component="ServerMode"
      file-name="ServerMode.vue"
      :files="[{ label: 'data/mockApi.ts', code: mockApiCode }]"
      table-id="docs-mode-server"
      title="Server mode"
    >
      Pass an <code>api</code> object. The table calls <code>api.get</code> when paging, sorting, search, advanced filters or hard
      filters change, and shows a <strong>Refresh</strong> button. Open <strong>Debug</strong> to see every request and response.
    </DocsExample>

    <DocsHeading id="api-object" :level="3">The <code>api</code> object</DocsHeading>
    <DocsCode class="mb-4" :code="apiSnippet" label="api.ts" />
    <p><code>api.get</code> is called with:</p>
    <DocsPropsTable :headers="['Argument', 'Description']" :rows="apiArgs" />
  </DocsPage>
</template>
