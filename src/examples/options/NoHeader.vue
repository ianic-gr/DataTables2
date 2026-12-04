<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    { title: "Year", key: "year" },
    { title: "City", key: "dealer.city" },
  ];

  const options = {
    header: false, // no toolbar: no search, filters, columns or export
    showSelect: false,
    density: "compact",
    itemsPerPage: 5,
    color: "deep-purple",
  };

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable
    id="docs-options-no-header"
    border
    :data="data"
    elevation="0"
    :headers="headers"
    :options="options"
  />
</template>
