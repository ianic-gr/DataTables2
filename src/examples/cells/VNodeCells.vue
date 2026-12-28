<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { VChip, VProgressLinear } from "vuetify/components";
  import { type Car, cars, type CarStatus } from "@/examples/data/cars";

  const statusColors: Record<CarStatus, string> = {
    available: "success",
    reserved: "warning",
    sold: "grey",
  };

  const headers: ColumnDef<Car>[] = [
    // A plain element
    { title: "Car", key: "name", cell: ({ value }) => h("strong", value) },
    // A Vuetify component with a default slot
    {
      title: "Status",
      key: "status",
      cell: ({ value }) =>
        h(VChip, { color: statusColors[value as CarStatus], size: "small", label: true }, () => value),
    },
    // Use the whole row through `item`
    {
      title: "Horsepower",
      key: "horsepower",
      cell: ({ value, item }) =>
        h("div", { style: "min-width: 140px" }, [
          h("div", { class: "text-body-small" }, `${value} hp · ${item.engine}`),
          h(VProgressLinear, { modelValue: (value / 700) * 100, color: "primary", height: 6, rounded: true }),
        ]),
    },
    // Return a list of nodes
    {
      title: "Tags",
      key: "tags",
      value: (item) => item.tags.join(", "),
      cell: ({ item }) =>
        item.tags.length > 0
          ? h("div", { class: "d-flex flex-wrap ga-1" }, item.tags.map((tag) => h(VChip, { size: "x-small" }, () => tag)))
          : "-",
    },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-cells-vnodes" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
