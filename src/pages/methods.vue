<script setup lang="ts">
import MethodsAndEvents from "@/examples/methods/MethodsAndEvents.vue";
import methodsAndEventsCode from "@/examples/methods/MethodsAndEvents.vue?raw";
import mockApiCode from "@/examples/data/mockApi.ts?raw";
import { methodsSnippet } from "@/docs/snippets";

const methods = [
  ["`refreshTable(userOptions?)`", "Remounts the table from its saved state. Stops after 99 calls per instance (remount-loop guard)."],
  ["`refetchData(userOptions?)`", "Server mode: calls `api.get` again and keeps the current page, sort and search."],
  ["`updateAdvancedFilter(key, value, comparison = \"=\")`", "Sets an advanced filter in code and applies it."],
  ["`triggerHook(name, payload)`", "Calls a registered hook."],
];

const events = [
  ["`refresh-table`", "`refreshTable()` ran (also after Clear Table Data)."],
  ["`refetch-data`", "`refetchData()` ran (also from the header's Refresh button)."],
];

const hooks = [
  ["`hardFilters:activate`", "hard filter id", "Selects the chip"],
  ["`hardFilters:deactivate`", "hard filter id", "Deselects the chip"],
];

const userOptions = [
  ["`state`", "`{ page?, itemsPerPage?, sortBy?, search? }`"],
  ["`columns`", "`{ selected?: string[], sorted?: string[] }`"],
];
</script>

<template>
  <DocsPage title="Methods, events & hooks" lead="Take a template ref to the table to call its methods.">
    <h2 id="methods">Exposed methods</h2>
    <DocsPropsTable :headers="['Method', 'Description']" :rows="methods" />
    <p><code>userOptions</code> forces state before refreshing:</p>
    <DocsPropsTable :headers="['Key', 'Shape']" :rows="userOptions" />
    <DocsCode :code="methodsSnippet" label="usage" />

    <h2 id="events">Events</h2>
    <DocsPropsTable :headers="['Event', 'When']" :rows="events" />

    <h2 id="hooks">Hooks</h2>
    <DocsPropsTable :headers="['Hook', 'Payload', 'Effect']" :rows="hooks" />

    <h2 id="try-it">Try it</h2>
    <DocsExample
      title="Every method on a server-mode table"
      table-id="docs-methods"
      :component="MethodsAndEvents"
      :code="methodsAndEventsCode"
      file-name="MethodsAndEvents.vue"
      :files="[{ label: 'data/mockApi.ts', code: mockApiCode }]"
    >
      Each button calls a method. Open <strong>Debug</strong> to see the <code>api.get</code> calls and state changes it causes.
    </DocsExample>

    <v-alert density="compact" type="warning" variant="tonal">
      <code>updateAdvancedFilter</code> sends its value over a global event bus, so it currently reaches
      <strong>every</strong> table mounted on the page, not only the one you called it on. Hooks are global too: the most recently
      mounted table with hard filters owns them. This page has one table so the demo stays correct.
    </v-alert>
  </DocsPage>
</template>
