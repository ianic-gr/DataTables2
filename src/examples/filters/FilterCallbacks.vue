<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars, tagItems } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    {
      // `key`: the "Dealer" column filters on dealer.country, not on dealer.city
      title: "Dealer",
      key: "dealer.city",
      value: (item) => `${item.dealer.city}, ${item.dealer.country}`,
      advancedFilter: {
        key: "dealer.country",
        component: "select",
        options: { items: ["Germany", "Greece", "Portugal", "United Kingdom"] },
      },
    },
    {
      // `filterReturnValue`: compare in thousands. Type 50 and pick ">=" for 50 000 € and up
      title: "Price (k€)",
      key: "price",
      value: (item) => (item.price / 1000).toFixed(1),
      advancedFilter: {
        component: "comparison",
        filterReturnValue: ({ value }) => value / 1000,
      },
    },
    {
      // `customFilterFn`: own matching for array values.
      // `valueFormatter`: how the active-filter chip shows the value
      title: "Tags",
      key: "tags",
      value: (item) => item.tags.join(", "),
      advancedFilter: {
        component: "select",
        options: { items: tagItems, multiple: true },
        customFilterFn: ({ value, filterValue }) =>
          !filterValue?.length || filterValue.every((tag: string) => (value as string[]).includes(tag)),
        valueFormatter: ({ value }) => `has ${value}`,
      },
    },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-filters-callbacks" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
