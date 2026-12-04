<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    {
      // `value` computes what is shown, printed and exported (CSV, PDF)
      title: "Listed",
      key: "listedAt",
      value: (item) => new Date(item.listedAt).toLocaleString(),
      // `value` returns a locale string, so sort on the raw date instead
      sortRaw: (a, b) => Date.parse(a.listedAt) - Date.parse(b.listedAt),
      // Excel gets the raw value with this number format
      excelCellFormat: "dd/mm/yyyy hh:mm",
    },
    {
      // A key that does not exist on the row: the column is fully computed
      title: "Price / hp",
      key: "pricePerHp",
      value: (item) => (item.price / item.horsepower).toFixed(1),
      align: "end",
      advancedFilter: false,
    },
    {
      title: "Tags",
      key: "tags",
      // Empty strings render as "-"
      value: (item) => item.tags.join(", "),
    },
    {
      // `lock` skips the plugin's cell slot: Vuetify renders the value as-is
      title: "Price (raw, lock)",
      key: "price",
      lock: true,
    },
    {
      // `printable: false` leaves it out of print, Excel, CSV and PDF
      title: "Internal note",
      key: "note",
      printable: false,
      advancedFilter: false,
      value: (item) => (item.status === "sold" ? "archive" : ""),
    },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-columns-computed" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
