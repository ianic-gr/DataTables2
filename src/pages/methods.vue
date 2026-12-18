<script setup lang="ts">
  import { methodsSnippet } from "@/docs/snippets";
  import mockApiCode from "@/examples/data/mockApi.ts?raw";
  import MethodsAndEvents from "@/examples/methods/MethodsAndEvents.vue";
  import methodsAndEventsCode from "@/examples/methods/MethodsAndEvents.vue?raw";

  const methods = [
    ["`refreshTable(userOptions?)`", "Remounts the table from its saved state. Stops after 99 calls per instance (remount-loop guard)."],
    ["`refetchData(userOptions?)`", "Server mode: calls `api.get` again and keeps the current page, sort and search. A forced `state` is sent in one request and becomes the table's new state; later calls without it keep the current state."],
    ["`updateAdvancedFilter(key, value, comparison = \"=\")`", "Sets an advanced filter in code and applies it, on this table only."],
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
    ["`state`", "`{ page?, itemsPerPage?, sortBy?, search? }`", "Keys you leave out keep their current value."],
    ["`columns`", "`{ selected?: string[], sorted?: string[] }`", "Unknown keys are ignored. Without `sorted` the current order stays; columns missing from `sorted` go after the listed ones."],
  ];
</script>

<template>
  <DocsPage lead="Take a template ref to the table to call its methods." title="Methods, events & hooks">
    <DocsHeading id="methods">Exposed methods</DocsHeading>
    <DocsPropsTable :headers="['Method', 'Description']" :rows="methods" />
    <p><code>userOptions</code> forces state before refreshing:</p>
    <DocsPropsTable :headers="['Key', 'Shape', 'Notes']" :rows="userOptions" />
    <DocsCode :code="methodsSnippet" label="usage" />

    <DocsHeading id="events">Events</DocsHeading>
    <DocsPropsTable :headers="['Event', 'When']" :rows="events" />

    <DocsHeading id="hooks">Hooks</DocsHeading>
    <DocsPropsTable :headers="['Hook', 'Payload', 'Effect']" :rows="hooks" />

    <DocsHeading id="try-it">Try it</DocsHeading>

    <DocsExample
      :code="methodsAndEventsCode"
      :component="MethodsAndEvents"
      file-name="MethodsAndEvents.vue"
      :files="[{ label: 'data/mockApi.ts', code: mockApiCode }]"
      table-id="docs-methods"
      title="Every method on a server-mode table"
    >
      Each button calls a method. Open <strong>Debug</strong> to see the <code>api.get</code> calls and state changes it causes.
    </DocsExample>

    <DocsAlert type="warning">
      <code>updateAdvancedFilter</code> sends its value over a global event bus, so it currently reaches
      <strong>every</strong> table mounted on the page, not only the one you called it on. Hooks are global too: the most recently
      mounted table with hard filters owns them. This page has one table so the demo stays correct.
    </DocsAlert>
  </DocsPage>
</template>
