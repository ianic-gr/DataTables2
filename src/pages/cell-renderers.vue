<script setup lang="ts">
import VNodeCells from "@/examples/cells/VNodeCells.vue";
import vnodeCellsCode from "@/examples/cells/VNodeCells.vue?raw";
import RendererFrameworks from "@/examples/cells/RendererFrameworks.vue";
import rendererFrameworksCode from "@/examples/cells/RendererFrameworks.vue?raw";

const renderers = [
  ["`DTLink`", "`options: { text, to?, href?, class?, ... }`", "`RouterLink` when `to` is set, otherwise `<a>`"],
  ["`DTButton`", "`options: VBtn props`", "`v-btn`"],
  ["`DTActionButtons`", "`buttons: VListItem props[]`", "A ⋮ button that opens a menu of actions"],
];
</script>

<template>
  <DocsPage
    title="Cell renderers"
    lead="A column's `cell` function receives `{ value, item, internalItem, column }` and returns a VNode (`h(...)`), a component, a string or a number."
  >
    <DocsExample title="VNodes and Vuetify components" table-id="docs-cells-vnodes" :component="VNodeCells" :code="vnodeCellsCode" file-name="VNodeCells.vue">
      <code>cell</code> only changes what is shown. Search, filters and exports still use the raw value or <code>value()</code>.
    </DocsExample>

    <h2 id="frameworks">Ready-made renderers</h2>
    <p>Get them with <code>useCellRendererFrameworks()</code>:</p>
    <DocsPropsTable :headers="['Renderer', 'Props', 'Renders']" :rows="renderers" />

    <DocsExample
      title="DTLink, DTButton and DTActionButtons"
      table-id="docs-cells-renderers"
      :component="RendererFrameworks"
      :code="rendererFrameworksCode"
      file-name="RendererFrameworks.vue"
    >
      Give action columns <code>sortable: false</code>, <code>printable: false</code> and <code>advancedFilter: false</code>.
    </DocsExample>
  </DocsPage>
</template>
