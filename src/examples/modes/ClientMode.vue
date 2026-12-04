<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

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
  <DataTable id="docs-mode-client" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
