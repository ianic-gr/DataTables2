<script setup lang="ts">
  import { storageSnippet } from "@/docs/snippets";
  import PersistedState from "@/examples/state/PersistedState.vue";
  import persistedStateCode from "@/examples/state/PersistedState.vue?raw";

  const keys = [
    ["`datatables-state`", "Array of per-table state objects, keyed by table `id`."],
    ["`datatables-state-v`", "Schema version. A mismatch clears all saved state."],
  ];
</script>

<template>
  <DocsPage
    lead="Each table's search, advanced filters, hard filters, selected and ordered columns, page, page size and sorting are saved in `localStorage`."
    title="State persistence"
  >
    <DocsPropsTable :headers="['localStorage key', 'Content']" :rows="keys" />

    <DocsExample
      :code="persistedStateCode"
      :component="PersistedState"
      file-name="PersistedState.vue"
      table-id="docs-state"
      title="Watch the state being saved"
    >
      The debug panel is a good fit here: change the table, then compare <strong>Store state</strong> with
      <strong>localStorage</strong>. Reload the page and the table comes back the same. <strong>Reset saved state</strong> removes only
      this table's entry.
    </DocsExample>

    <h2 id="shape">Saved shape</h2>
    <DocsCode :code="storageSnippet" label="localStorage" />

    <h2 id="reset">When saved state is dropped</h2>

    <ul>
      <li>
        <strong>When the table's <code>headers</code> change.</strong> The hash is <code>sha-256(JSON.stringify(headers))</code>, so changes that
        only touch functions (<code>value</code>, <code>cell</code>...) do <em>not</em> reset it.
      </li>

      <li><strong>When the schema version changes</strong> (<code>datatables-state-v</code>): every table is reset.</li>

      <li>
        <strong>When the user asks:</strong> More → Clear Table Data lets them reset search, advanced filters, hard filters and options.
      </li>
    </ul>

    <v-alert class="mt-4" density="compact" type="warning" variant="tonal">
      The table <code>id</code> must be unique. Two mounted tables with the same id share and overwrite each other's state.
    </v-alert>
  </DocsPage>
</template>
