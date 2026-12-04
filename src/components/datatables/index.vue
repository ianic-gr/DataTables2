<script setup lang="ts">
  import type { AdvancedFilterSavePayload, Comparison, SetUserOptionsParams, TableExposed, TableProps } from "@/types";
  import { useEventBus } from "@vueuse/core";
  import { useUserState } from "@/composables/useUserState.ts";
  import { useDatatablesHooksStore } from "@/stores/DatatablesHooksStore";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import { applyUserColumns } from "@/utils/applyUserColumns";

  const props = withDefaults(defineProps<TableProps>(), {
    api: undefined,
    data: () => [],
    options: () => ({}),
    params: () => ({}),
    hardFilters: () => [],
    headers: () => [],
    loading: false,
    locale: "en",
    title: "",
    virtual: false,
  });

  const { triggerHook } = useDatatablesHooksStore();
  const { setUserOptions } = useUserState();
  const { getCurrentTable } = useDatatablesStore();
  // Scoped per table id, so updateAdvancedFilter() only reaches this table's filter dialog
  const advancedFilterBus = useEventBus<string, AdvancedFilterSavePayload>(`advancedFilters:${props.id}`);

  const table = useTemplateRef<{ tableRef: TableExposed | null }>("table");
  const tableKey = ref(0);

  const refreshTable = async (userOptions: SetUserOptionsParams = {}) => {
    setUserOptions(userOptions);

    // Prevent infinite loop
    if (tableKey.value < 99) {
      emit("refreshTable");

      await nextTick();
      tableKey.value++;
    }
  };

  const refetchData = async (userOptions: SetUserOptionsParams = {}) => {
    await nextTick();
    if (!table.value?.tableRef) return;

    setUserOptions(userOptions);

    if (userOptions.columns) {
      const columns = getCurrentTable(props.id)?.options.columns;
      const headerKeys = props.headers.map((header) => header.key);
      if (columns) Object.assign(columns, applyUserColumns(columns, userOptions.columns, headerKeys));
    }

    if (table.value.tableRef.reloadItems) {
      await table.value.tableRef.reloadItems(userOptions.state ?? {});
      emit("refetchData");
    }
  };

  const updateAdvancedFilter = (key: string, value: unknown, comparison: Comparison = "=") => {
    advancedFilterBus.emit("save", { key, value, comparison });
  };

  const emit = defineEmits(["refreshTable", "refetchData"]);

  provide("table_props", props);
  provide("triggerHook", triggerHook);

  defineExpose({ refreshTable, refetchData, triggerHook, updateAdvancedFilter });
</script>

<template>
  <DatatablesBlueprint
    :id="id"
    :key="`${id}-${tableKey}`"
    ref="table"
    @refetch-data="refetchData"
    @refresh-table="refreshTable"
  />
</template>
