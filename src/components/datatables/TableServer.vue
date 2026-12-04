<script setup lang="ts">
  import type { DataItem, Header, PluginOptions, ResolvedTableProps, TableOptions, TablePageOptions } from "@/types";
  import defu from "defu";
  import _ from "lodash";
  import { useTableData } from "@/composables/useTableData";
  import { useTableState } from "@/composables/useTableState";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import { CellRender } from "@/utils/cellRender";
  import deepClone from "@/utils/deepClone";
  import { deepEqual } from "@/utils/deepEqual";
  import { getAdvancedFilter } from "@/utils/getAdvancedFilter";

  const { tableState, searchState, headersState, advancedFiltersState, hardFiltersState, saveTableOptions }
    = useTableState();
  const { tableData } = useTableData();
  const { setData } = useDatatablesStore();

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const model = defineModel<unknown[]>();

  const datatableServer = useTemplateRef("datatableServer");
  const loading = ref(false);
  const itemsLength = ref(0);

  const tableOptions = computed<TableOptions>(() => defu(table_props.options, datatablesPluginOptions.options));
  const advancedFilters = computed(() => {
    return Object.fromEntries(
      Object.entries(deepClone(advancedFiltersState.value)).map(([key, filter]) => {
        const header = headersState.value?.find((h) => h.key === key);
        const filterReturnValue = getAdvancedFilter(header)?.filterReturnValue;

        if (typeof filterReturnValue === "function") {
          filter.value = filterReturnValue({ value: filter.value });
        }

        return [key, filter];
      }),
    );
  });

  const returnObjectAttributes = computed(() => {
    return defu(table_props.api?.returnObjectAttributesMap ?? {}, {
      data: "data",
      total: "total",
    });
  });

  const getSlotItem = (header: Header) => {
    return header?.lock ? null : `item.${header.key}`;
  };

  const getItems = async ({ page, itemsPerPage, sortBy, search }: TablePageOptions) => {
    return await table_props.api!.get({
      search,
      page,
      itemsPerPage,
      sortBy,
      advancedFilters: advancedFilters.value,
      hardFilters: hardFiltersState.value,
      headers: headersState.value,
    });
  };

  const getItemsForPrint = async (): Promise<DataItem[]> => {
    await nextTick();
    if (!datatableServer.value) return [];

    const sortBy = datatableServer.value.sortBy;
    const search = datatableServer.value.search;
    const { data: dataObjKey } = returnObjectAttributes.value;

    const data = await getItems({
      page: 1,
      itemsPerPage: -1,
      sortBy,
      search,
    });

    return _.get(data, dataObjKey) as DataItem[];
  };

  const loadItems = async ({ page, itemsPerPage, sortBy, search }: TablePageOptions) => {
    loading.value = true;

    saveTableOptions({ page, itemsPerPage, sortBy, search });

    const { data: dataObjKey, total: totalObjKey } = returnObjectAttributes.value;
    const responseData = await getItems({ page, itemsPerPage, sortBy, search });

    if (!responseData) return;
    const data = responseData;

    tableData.value = _.get(data, dataObjKey);
    itemsLength.value = _.get(data, totalObjKey);

    loading.value = false;
  };

  // True while reloadItems() pushes forced options into the table, so the update:options events that causes are ignored
  let applyingForcedOptions = false;

  const onUpdateOptions = async (options: TablePageOptions) => {
    if (applyingForcedOptions) return;
    await loadItems(options);
  };

  const reloadItems = async (userOptions: TablePageOptions = {}) => {
    await nextTick();
    if (!datatableServer.value) return;

    const current: TablePageOptions = {
      page: Number(datatableServer.value.page),
      itemsPerPage: Number(datatableServer.value.itemsPerPage),
      sortBy: datatableServer.value.sortBy,
      search: datatableServer.value.search,
    };
    const next = defu<TablePageOptions, [TablePageOptions]>(userOptions, current);

    if (!deepEqual(next, current)) {
      applyingForcedOptions = true;

      // A new search makes v-data-table-server reset to page 1, so apply it first and the forced page after it
      if ((next.search ?? "") !== (current.search ?? "")) {
        setData({ table_id: table_props.id, name: "search", value: { query: next.search ?? "" } });
        saveTableOptions({ ...current, page: 1, search: next.search });
        await nextTick();
      }

      saveTableOptions(next);
      await nextTick();

      applyingForcedOptions = false;
    }

    await loadItems(next);
  };

  onMounted(async () => {
    await nextTick();
    watch(
      [advancedFiltersState, hardFiltersState],
      (newValues, oldValues) => {
        const [newAdvanced, newHard] = newValues;
        const [oldAdvanced, oldHard] = oldValues;

        if (!deepEqual(newAdvanced, oldAdvanced) || !deepEqual(newHard, oldHard)) {
          reloadItems();
        }
      },
      { deep: true },
    );
  });

  defineExpose({ getItemsForPrint, reloadItems });
</script>

<template>
  <v-data-table-server
    ref="datatableServer"
    v-model="model"
    :loading="loading || table_props.loading"
    v-bind="{ ...tableOptions, ...tableState.options.state }"
    :headers="headersState ?? undefined"
    :items="tableData"
    :items-length="itemsLength"
    :search="searchState"
    @update:options="onUpdateOptions"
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
  </v-data-table-server>
</template>
