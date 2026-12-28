<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "ID", key: "id", hidden: true, advancedFilter: false },
    { title: "Car", key: "name" },
    { title: "Engine", key: "engine" },
    { title: "Horsepower", key: "horsepower", align: "end" },
    {
      title: "Listed",
      key: "listedAt",
      value: (item) => new Date(item.listedAt).toLocaleDateString(),
      advancedFilter: { component: "datepicker", options: { multiple: "range", returnFormat: "YYYY-MM-DD" } },
    },
  ];

  const data = ref<Car[]>(cars);
  const selected = ref<number[]>([]);
</script>

<template>
  <DataTable id="docs-quick-start" v-model="selected" :data="data" :headers="headers" />

  <div class="text-body-medium mt-3">
    Selected ids: <code>{{ selected.length > 0 ? selected.join(", ") : "none" }}</code>
  </div>
</template>
