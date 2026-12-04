<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    // Starts hidden: turn it on in the Columns dialog (header → columns icon)
    { title: "ID", key: "id", hidden: true },
    // Any Vuetify header field works: width, align, sortable, fixed...
    { title: "Car", key: "name", width: 200, fixed: true },
    { title: "Year", key: "year", align: "center" },
    // Dot paths read nested properties
    { title: "City", key: "dealer.city" },
    { title: "Country", key: "dealer.country", hidden: true },
    { title: "Status", key: "status", sortable: false },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-columns-basic" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
