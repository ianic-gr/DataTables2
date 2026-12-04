<script setup lang="ts">
import Playground from "@/examples/playground/Playground.vue";
import playgroundCode from "@/examples/playground/Playground.vue?raw";
</script>

<template>
  <DocsPage
    title="Playground"
    lead="A kitchen-sink table for trying changes while you work on the plugin. Edit `src/examples/playground/Playground.vue`; Vite hot-reloads it here."
  >
    <DocsExample title="Kitchen sink" table-id="test" :component="Playground" :code="playgroundCode" file-name="Playground.vue">
      Every feature at once: computed and custom cells, all filter types, hard filters, expanded rows, a toolbar component and
      action buttons. It calls <code>updateAdvancedFilter("engine", "V8")</code> two seconds after mounting.
    </DocsExample>
  </DocsPage>
</template>
