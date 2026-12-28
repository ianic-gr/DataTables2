<script setup lang="ts">
  import BasicColumns from "@/examples/columns/BasicColumns.vue";
  import basicColumnsCode from "@/examples/columns/BasicColumns.vue?raw";
  import ComputedValues from "@/examples/columns/ComputedValues.vue";
  import computedValuesCode from "@/examples/columns/ComputedValues.vue?raw";

  const fields = [
    ["`key`", "`string`", 'Row property. Dot paths such as `"dealer.city"` work.'],
    ["`value`", "`(item: T) => any`", "Computes the shown value. Also used for print, CSV and PDF export."],
    [
      "`cell`",
      "`({ value, item, internalItem, column }) => VNode | Component | string`",
      "Custom rendering. See Cell renderers.",
    ],
    ["`hidden`", "`boolean`", "Starts hidden; users can turn it on in the Columns dialog."],
    ["`printable`", "`boolean`", "`false` leaves the column out of print, Excel, CSV and PDF."],
    [
      "`excelCellFormat`",
      "`string`",
      'Excel number format, e.g. `"dd/mm/yyyy hh:mm:ss"` or `"#,##0.00"`. Excel then uses the raw value, not `value()`.',
    ],
    [
      "`advancedFilter`",
      "`AdvancedFilterConfig | false`",
      "Filter config. `false` removes the column from the filter dialog. Leave it out for a text field.",
    ],
    ["`lock`", "`boolean`", "Skips the plugin's cell slot, so Vuetify renders the value as-is."],
  ];
</script>

<template>
  <DocsPage
    lead="`ColumnDef<T>` extends Vuetify's `DataTableHeader`, so every Vuetify header field works: `title`, `key`, `width`, `align`, `sortable`, `sortRaw`, `cellProps`, `fixed`..."
    title="Column definitions"
  >
    <DocsHeading id="fields">Fields added by the plugin</DocsHeading>
    <DocsPropsTable :headers="['Field', 'Type', 'Description']" :rows="fields" />

    <p>
      Empty values (<code>""</code>, <code>null</code>, <code>undefined</code>) render as <code>-</code>. <code>0</code> is
      shown as <code>0</code>.
    </p>

    <DocsHeading id="examples">Examples</DocsHeading>

    <DocsExample
      :code="basicColumnsCode"
      :component="BasicColumns"
      file-name="BasicColumns.vue"
      table-id="docs-columns-basic"
      title="Basic columns"
    >
      Hidden columns, nested keys and plain Vuetify header fields. Open the Columns dialog (column icon in the header) to
      show, hide and reorder columns, or use <strong>Select all</strong> to turn every column on or off at once; the debug log
      shows <code>options.columns</code> change.
    </DocsExample>

    <DocsExample
      :code="computedValuesCode"
      :component="ComputedValues"
      file-name="ComputedValues.vue"
      table-id="docs-columns-computed"
      title="Computed values"
    >
      <code>value</code>, <code>sortRaw</code>, <code>excelCellFormat</code>, <code>lock</code> and <code>printable</code>.
      Export the table to compare what each format gets.
    </DocsExample>
  </DocsPage>
</template>
