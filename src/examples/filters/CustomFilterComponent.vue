<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars, statusItems } from "@/examples/data/cars";
  import StatusFilter from "./StatusFilter.vue";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name", advancedFilter: false },
    {
      title: "Status",
      key: "status",
      advancedFilter: {
        // Any component with v-model. Always wrap it in markRaw()
        component: markRaw(StatusFilter),
        options: { items: statusItems },
      },
    },
    { title: "City", key: "dealer.city", advancedFilter: false },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-filters-custom" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
