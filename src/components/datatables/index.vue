<script setup lang="ts">
import type { AdvancedFilterSavePayload, Comparison, SetUserOptionsParams, TableExposed, TableProps } from "@/types";
import { useDatatablesHooksStore } from "@/stores/DatatablesHooksStore";
import { useUserState } from "@/composables/useUserState.ts";
import { useEventBus } from "@vueuse/core";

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
const { storeOptions, setUserOptions } = useUserState();
const advancedFilterBus = useEventBus<string, AdvancedFilterSavePayload>("advancedFilters");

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
  if (!table.value || !table.value?.tableRef) return;

  setUserOptions(userOptions);

  if (table.value.tableRef.reloadItems) {
    table.value.tableRef.reloadItems(storeOptions.state.value);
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
    ref="table"
    :key="`${id}-${tableKey}`"
    @refresh-table="refreshTable"
    @refetch-data="refetchData"
  />
</template>
