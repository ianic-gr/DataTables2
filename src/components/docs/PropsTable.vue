<script setup lang="ts">
  /**
   * API reference table. Cells are strings; wrap code in backticks.
   * The first column is the name column.
   */
  interface Props {
    headers: string[];
    rows: string[][];
  }
  defineProps<Props>();

  /** "`key`" → "key": the name column is already monospace. */
  const unwrapCode = (text: string) => (/^`[^`]+`$/.test(text) ? text.slice(1, -1) : text);
</script>

<template>
  <v-card class="docs-api-table my-4" rounded="lg" variant="outlined">
    <v-table density="comfortable">
      <thead>
        <tr>
          <th v-for="header in headers" :key="header" class="font-weight-bold">{{ header }}</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(row, i) in rows" :key="i">
          <template v-for="(cell, j) in row" :key="j">
            <td v-if="j === 0" class="docs-api-table__name text-no-wrap">
              <DocsText :text="unwrapCode(cell)" />
            </td>

            <td v-else class="docs-prose py-3">
              <DocsText :text="cell" />
            </td>
          </template>
        </tr>
      </tbody>
    </v-table>
  </v-card>
</template>
