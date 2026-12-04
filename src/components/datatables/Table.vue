<script setup lang="ts">
  import type { Header, PluginOptions, ResolvedTableProps, TableOptions } from "@/types";
  import defu from "defu";
  import { useTableData } from "@/composables/useTableData";
  import { useTableState } from "@/composables/useTableState";
  import { CellRender } from "@/utils/cellRender";

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const model = defineModel<unknown[]>();

  const { tableState, searchState, headersState, saveTableOptions } = useTableState();
  const { filteredData } = useTableData();

  const datatable = useTemplateRef("datatable");

  const tableOptions = computed<TableOptions>(() => defu(table_props.options, datatablesPluginOptions.options));

  const getSlotItem = (header: Header) => {
    return header?.lock ? null : `item.${header.key}`;
  };

  const getItemsForPrint = () => {
    return filteredData.value;
  };

  defineExpose({ getItemsForPrint });
</script>

<template>
  <v-data-table
    ref="datatable"
    v-model="model"
    :loading="table_props.loading"
    v-bind="{ ...tableOptions, ...tableState.options.state }"
    :items="filteredData"
    :headers="headersState ?? undefined"
    :search="searchState"
    @update:options="saveTableOptions"
  >
    <template #loading>
      <v-skeleton-loader type="table-row@20" />
    </template>

    <template v-for="(header, i) in headersState" :key="i" #[getSlotItem(header)]="{ item, internalItem, value, column }">
      <CellRender
        v-if="column?.cell"
        :params="{ item, internalItem, value, column }"
        :render="column.cell({ item, internalItem, value, column })"
      />

      <template v-else>
        {{ value === null || value === undefined || value === "" ? "-" : value }}
      </template>
    </template>

    <template #expanded-row="{ columns, item }">
      <tr class="expandable-row">
        <td class="expandable-row--column" :colspan="columns.length">
          <component
            :is="table_props.options.expandedRowRenderer"
            v-if="table_props.options.expandedRowRenderer"
            :params="{ columns, item }"
          />
        </td>
      </tr>
    </template>
  </v-data-table>
</template>
