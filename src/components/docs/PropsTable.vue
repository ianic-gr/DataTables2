<script setup lang="ts">
  /**
   * API reference table. Cells are strings; wrap code in backticks.
   */
  interface Props {
    headers: string[];
    rows: string[][];
  }
  defineProps<Props>();
</script>

<template>
  <v-table class="docs-props-table mb-6" density="compact">
    <thead>
      <tr>
        <th v-for="header in headers" :key="header" class="font-weight-bold">{{ header }}</th>
      </tr>
    </thead>

    <tbody>
      <tr v-for="(row, i) in rows" :key="i">
        <td v-for="(cell, j) in row" :key="j" :class="{ 'text-no-wrap': j === 0 }">
          <DocsText :text="cell" />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<style scoped>
.docs-props-table {
  border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}

.docs-props-table td {
  vertical-align: top;
  padding-top: 8px !important;
  padding-bottom: 8px !important;
}
</style>
