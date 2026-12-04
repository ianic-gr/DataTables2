<script setup lang="ts">
  import Playground from "@/examples/playground/Playground.vue";
  import playgroundCode from "@/examples/playground/Playground.vue?raw";
</script>

<template>
  <DocsPage
    lead="A kitchen-sink table for trying changes while you work on the plugin. Edit `src/examples/playground/Playground.vue`; Vite hot-reloads it here."
    title="Playground"
  >
    <DocsExample
      :code="playgroundCode"
      :component="Playground"
      file-name="Playground.vue"
      table-id="test"
      title="Kitchen sink"
    >
      Every feature at once: computed and custom cells, all filter types, hard filters, expanded rows, a toolbar component and
      action buttons. It calls <code>updateAdvancedFilter("engine", "V8")</code> two seconds after mounting.
    </DocsExample>
  </DocsPage>
</template>
