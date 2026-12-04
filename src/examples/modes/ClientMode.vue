<script setup lang="ts">
import type { ColumnDef } from "@ianicdev/datatables2";
import { cars, type Car } from "@/examples/data/cars";

const headers: ColumnDef<Car>[] = [
  { title: "Car", key: "name" },
  { title: "Year", key: "year" },
  { title: "Status", key: "status" },
  { title: "City", key: "dealer.city" },
];

// Only `data`: filtering, sorting and paging happen in the browser
const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-mode-client" :headers="headers" :data="data" :options="{ itemsPerPage: 5 }" />
</template>
