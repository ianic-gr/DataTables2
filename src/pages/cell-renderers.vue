<script setup lang="ts">
  import RendererFrameworks from "@/examples/cells/RendererFrameworks.vue";
  import rendererFrameworksCode from "@/examples/cells/RendererFrameworks.vue?raw";
  import VNodeCells from "@/examples/cells/VNodeCells.vue";
  import vnodeCellsCode from "@/examples/cells/VNodeCells.vue?raw";

  const renderers = [
    ["`DTLink`", "`options: { text, to?, href?, class?, ... }`", "`RouterLink` when `to` is set, otherwise `<a>`"],
    ["`DTButton`", "`options: VBtn props`", "`v-btn`"],
    ["`DTActionButtons`", "`buttons: VListItem props[]`", "A ⋮ button that opens a menu of actions"],
  ];
</script>

<template>
  <DocsPage
    lead="A column's `cell` function receives `{ value, item, internalItem, column }` and returns a VNode (`h(...)`), a component, a string or a number."
    title="Cell renderers"
  >
    <DocsExample
      :code="vnodeCellsCode"
      :component="VNodeCells"
      file-name="VNodeCells.vue"
      table-id="docs-cells-vnodes"
      title="VNodes and Vuetify components"
    >
      <code>cell</code> only changes what is shown. Search, filters and exports still use the raw value or <code>value()</code>.
    </DocsExample>

    <DocsHeading id="frameworks">Ready-made renderers</DocsHeading>
    <p>Get them with <code>useCellRendererFrameworks()</code>:</p>
    <DocsPropsTable :headers="['Renderer', 'Props', 'Renders']" :rows="renderers" />

    <p>
      An <code>href</code> must be relative or use <code>http(s):</code>, <code>mailto:</code> or <code>tel:</code>. Any other URL,
      such as <code>javascript:</code>, is dropped.
    </p>

    <DocsExample
      :code="rendererFrameworksCode"
      :component="RendererFrameworks"
      file-name="RendererFrameworks.vue"
      table-id="docs-cells-renderers"
      title="DTLink, DTButton and DTActionButtons"
    >
      Give action columns <code>sortable: false</code>, <code>printable: false</code> and <code>advancedFilter: false</code>.
    </DocsExample>
  </DocsPage>
</template>
