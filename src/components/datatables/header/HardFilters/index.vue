<script setup lang="ts">
  import type { HardFilterQuery, ResolvedTableProps } from "@/types";
  import { useDatatablesStore } from "@/stores/DatatablesStore";

  const datatablesStore = useDatatablesStore();
  const { setData } = datatablesStore;

  const hardFiltersData = ref<HardFilterQuery>({});

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const selectedKey = ref(0);

  const save = () => {
    const query = Object.entries(hardFiltersData.value)
      // Values are hard filter objects, or null when a selected id matched none
      .filter(([, value]) => value !== null && value !== undefined)
      .reduce((result: HardFilterQuery, [key, value]) => {
        result[key] = value;
        return result;
      }, {});

    setData({
      table_id: table_props.id,
      name: "hardFilters",
      value: { query },
    });
  };

  watch(
    () => table_props.hardFilters,
    () => {
      selectedKey.value++;
    },
  );
</script>

<template>
  <DatatablesHeaderHardFiltersSelected :key="selectedKey" v-model="hardFiltersData" @save="save" />
</template>
