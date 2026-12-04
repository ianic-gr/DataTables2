<script setup lang="ts">
  import type { AdvancedFilterSavePayload, BusEmits, FilterQuery, ResolvedTableProps } from "@/types";
  import { useEventBus } from "@vueuse/core";
  import { useTableState } from "@/composables/useTableState";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import deepClone from "@/utils/deepClone";
  import { deepEqual } from "@/utils/deepEqual";

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const busEmits = inject<BusEmits>("busEmits")!;

  interface Props {
    showSelected: boolean;
  }
  defineProps<Props>();

  const datatablesStore = useDatatablesStore();
  const { advancedFiltersState } = useTableState();
  const bus = useEventBus<string, AdvancedFilterSavePayload>(`advancedFilters:${table_props.id}`);

  const { setData } = datatablesStore;

  const dialog = defineModel<boolean>({ required: true });

  const advancedFiltersData = ref<FilterQuery>({});

  const save = () => {
    const newFilters = Object.entries(advancedFiltersData.value)
      .filter(([, filter]) => {
        const value = filter.value;

        if (Array.isArray(value) || typeof value === "string") {
          return value.length > 0;
        }

        return value !== null && value !== undefined && value !== "";
      })
      .reduce((result: FilterQuery, [key, filter]) => {
        result[key] = filter;
        return result;
      }, {});

    // Only update if the filters have actually changed
    if (!deepEqual(newFilters, advancedFiltersState.value)) {
      setData({
        table_id: table_props.id,
        name: "advancedFilters",
        value: { query: deepClone(newFilters) },
      });

      busEmits("advancedFilters:update", newFilters);
    }

    dialog.value = false;
  };

  const listener = (event: string, payload?: AdvancedFilterSavePayload) => {
    if (event === "save" && payload) {
      advancedFiltersData.value[payload.key] = { comparison: payload.comparison, value: payload.value };
      save();
    }
  };

  const unsubscribe = bus.on(listener);

  onMounted(() => {
    advancedFiltersData.value = deepClone(advancedFiltersState.value);
  });
  onUnmounted(unsubscribe);
</script>

<template>
  <div>
    <v-dialog v-model="dialog" max-width="550" :retain-focus="false">
      <template #default="{ isActive }">
        <DatatablesHeaderAdvancedFiltersFields
          v-model="advancedFiltersData"
          @close-dialog="isActive.value = false"
          @save="save"
        />
      </template>
    </v-dialog>

    <DatatablesHeaderAdvancedFiltersSelected
      v-if="Object.keys(advancedFiltersState).length > 0 && showSelected"
      v-model="advancedFiltersData"
      @save="save"
    />
  </div>
</template>
