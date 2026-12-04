<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { brandItems, type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    // Default: a text field with case-insensitive "contains"
    { title: "Model", key: "model" },
    {
      // select: VAutocomplete. With `multiple`, "equals any of"
      title: "Brand",
      key: "brand",
      advancedFilter: { component: "select", options: { items: brandItems, multiple: true, chips: true } },
    },
    {
      // number: VNumberInput, "contains" on the string form
      title: "Year",
      key: "year",
      advancedFilter: { component: "number", options: { controlVariant: "stacked", min: 2015, max: 2025 } },
    },
    {
      // comparison: number + operator (>, <, >=, <=, =)
      title: "Horsepower",
      key: "horsepower",
      advancedFilter: { component: "comparison" },
    },
    {
      // datepicker: VDateInput, inclusive day range
      title: "Listed",
      key: "listedAt",
      value: (item) => new Date(item.listedAt).toLocaleDateString(),
      advancedFilter: { component: "datepicker", options: { multiple: "range", returnFormat: "YYYY-MM-DD" } },
    },
    // `false`: not in the filter dialog
    { title: "ID", key: "id", advancedFilter: false },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-filters-builtin" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
