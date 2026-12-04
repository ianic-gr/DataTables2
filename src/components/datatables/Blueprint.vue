<script setup lang="ts">
  import type { PluginOptions, ResolvedTableProps, TableExposed } from "@/types";
  import type { ComponentPublicInstance } from "vue";
  import { useResizeObserver } from "@vueuse/core";
  import defu from "defu";
  import { useDatastate } from "@/composables/useDataState";
  import { useTableState } from "@/composables/useTableState";
  import { useUserState } from "@/composables/useUserState.ts";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import { applyUserColumns } from "@/utils/applyUserColumns";

  const Table = defineAsyncComponent(() => import("@/components/datatables/Table.vue"));
  const TableVirtual = defineAsyncComponent(() => import("@/components/datatables/TableVirtual.vue"));
  const TableServer = defineAsyncComponent(() => import("@/components/datatables/TableServer.vue"));

  const { storeOptions } = useUserState();
  const { saveTableOptions } = useTableState();

  const model = defineModel<unknown[]>();
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const tableRef = useTemplateRef<ComponentPublicInstance & TableExposed>("tableRef");
  const downloadModal = ref(false);
  const blueprintInit = ref(false);
  const tableInit = ref(false);

  const busEmits = defineEmits(["refreshTable", "refetchData", "advancedFilters:update", "hardFilters:update"]);

  const datatablesStore = useDatatablesStore();
  const { dataStateGet, tableDataState, checkTableState } = useDatastate(table_props);

  const { addTable, restoreData } = datatablesStore;

  const responsiveHeader = ref(false);

  useResizeObserver(
    () => tableRef.value?.$el,
    (entries) => {
      if (!tableInit.value) return;

      const entry = entries[0];
      const { width } = entry.contentRect;

      responsiveHeader.value = width < 950;
    },
  );

  const headerVisibility = computed(() => {
    const headerOption = table_props.options?.header;

    return headerOption === undefined || (typeof headerOption === "object" && headerOption !== null);
  });

  onMounted(async () => {
    addTable({ table_id: table_props.id });

    await checkTableState();

    const tableData = dataStateGet();

    if (tableData) {
      restoreData({ table_id: table_props.id, data: tableData });
    }

    const options = tableDataState.value.options;
    const columns = options.columns;

    if (!columns.sorted?.length) {
      if (!columns.selected?.length) {
        columns.selected = table_props.headers.filter((header) => !header.hidden).map((header) => header.key);
      }

      columns.sorted = table_props.headers.map((header) => header.key);
    }

    const userColumns = storeOptions.columns.value;
    if (userColumns.selected || userColumns.sorted) {
      const headerKeys = table_props.headers.map((header) => header.key);
      Object.assign(columns, applyUserColumns(columns, userColumns, headerKeys));
    }

    saveTableOptions(defu(storeOptions.state.value, tableDataState.value.options.state));

    blueprintInit.value = true;

    await nextTick();
    tableInit.value = true;
  });

  onBeforeUnmount(() => {
    tableInit.value = false;
  });

  provide("busEmits", busEmits);
  provide("tableRef", tableRef);
  provide("tableState", tableDataState);
  provide("downloadModal", downloadModal);

  defineExpose({ tableRef });
</script>

<template>
  <div v-if="blueprintInit" class="datatables-v2">
    <v-card v-bind="$attrs">
      <v-card-title v-if="headerVisibility">
        <DatatablesHeader :key="responsiveHeader ? 'responsive' : 'full'" :responsive-header />
      </v-card-title>

      <v-card-text class="pa-0">
        <component
          :is="table_props.api ? TableServer : table_props.virtual ? TableVirtual : Table"
          v-if="tableInit"
          :key="table_props.api ? 'server' : 'client'"
          ref="tableRef"
          v-model="model"
        />
      </v-card-text>
    </v-card>

    <v-dialog v-model="downloadModal" max-width="350" persistent>
      <v-list class="py-2" color="primary" elevation="12" rounded="lg">
        <v-list-item
          :prepend-icon="datatablesPluginOptions.header.icons.download"
          :title="$t('$datatables.preparing_download_file')"
        >
          <template #prepend>
            <div class="pe-4">
              <v-icon color="primary" size="x-large" />
            </div>
          </template>

          <template #append>
            <v-progress-circular color="primary" indeterminate="disable-shrink" size="16" width="2" />
          </template>
        </v-list-item>
      </v-list>
    </v-dialog>
  </div>
</template>

<style lang="scss">
  .datatables-v2 {
    th.v-data-table__td.v-data-table__th,
    th.v-data-table__td.v-data-table__th.v-data-table__th--sticky {
      .v-theme--light & {
        background-color: #f5f5f5;
      }
      border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));

      &:not(:last-child) {
        border-right: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
      }
    }

    td.v-data-table__td:not(:last-child) {
      border-right: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
    }
  }

  .options-list {
    .v-list-item__spacer {
      width: 10px !important;
    }
  }
</style>
