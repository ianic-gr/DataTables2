<script setup lang="ts">
  import ExportPrint from "@/examples/export/ExportPrint.vue";
  import exportPrintCode from "@/examples/export/ExportPrint.vue?raw";

  const formats = [
    ["Print", "Browser print dialog (print-js)", "Uses `value()` where set. HTML is printed as text."],
    ["Excel", "`<id>_<YYYY-MM-DD>.xlsx`", "Uses the raw value with `excelCellFormat` where set, otherwise `value()`. Column widths are sized automatically."],
    ["CSV", "`<id>_<YYYY-MM-DD>.csv`", "Uses `value()`. Arrays are joined with `, `; objects are JSON-encoded. Text starting with `=`, `+`, `-`, `@`, `|` or `%` gets a leading `'` so it can't run as a formula."],
    ["PDF", "`<id>_<YYYY-MM-DD>.pdf`", "One page per row, as label/value pairs."],
  ];
</script>

<template>
  <DocsPage lead="Under More (⋮), and the Download button on wide tables." title="Export & print">
    <DocsPropsTable :headers="['Action', 'Output', 'Notes']" :rows="formats" />

    <ul>
      <li>Exports use <strong>all filtered rows</strong>, not only the current page.</li>
      <li>Only the columns the user has enabled are printed and exported, in the order set in the Columns dialog.</li>
      <li>Columns with <code>printable: false</code> are always left out.</li>
      <li>In server mode, exports call <code>api.get</code> with <code>itemsPerPage: -1</code>.</li>
    </ul>

    <DocsExample
      :code="exportPrintCode"
      :component="ExportPrint"
      file-name="ExportPrint.vue"
      table-id="docs-export"
      title="Export and print"
    >
      Filter the table, then export it in each format and compare the files: the Actions column is missing, Status is upper case,
      and Excel keeps real dates and numbers.
    </DocsExample>
  </DocsPage>
</template>
