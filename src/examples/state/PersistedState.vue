<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "ID", key: "id", hidden: true },
    { title: "Car", key: "name" },
    { title: "Year", key: "year", advancedFilter: { component: "number" } },
    { title: "Status", key: "status" },
    { title: "City", key: "dealer.city" },
  ];

  const data = ref<Car[]>(cars);
  const table = ref();

  // Force a state on top of what was saved, then remount
  const showNewestFirst = () =>
    table.value.refreshTable({
      state: { page: 1, itemsPerPage: 10, sortBy: [{ key: "year", order: "desc" }] },
      columns: { selected: ["name", "year", "status"] },
    });
</script>

<template>
  <div class="d-flex flex-wrap ga-2 mb-3">
    <v-btn class="text-none" size="small" variant="tonal" @click="showNewestFirst">
      refreshTable({ state: { sortBy: year desc }, columns: { selected: [...] } })
    </v-btn>

    <v-btn class="text-none" size="small" variant="tonal" @click="table.refreshTable()">refreshTable()</v-btn>
  </div>

  <DataTable id="docs-state" ref="table" :data="data" :headers="headers" />
</template>
