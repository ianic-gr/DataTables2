<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { useCellRendererFrameworks } from "@ianicdev/datatables2";
  import { VChip } from "vuetify/components";
  import { type Car, cars } from "@/examples/data/cars";

  const { DTActionButtons } = useCellRendererFrameworks();

  const headers: ColumnDef<Car>[] = [
    { title: "ID", key: "id" },
    { title: "Car", key: "name" },
    {
      title: "Listed",
      key: "listedAt",
      // print, CSV and PDF use value(); Excel uses the raw date with this format
      value: (item) => new Date(item.listedAt).toLocaleDateString(),
      excelCellFormat: "dd/mm/yyyy",
    },
    {
      title: "Price",
      key: "price",
      value: (item) => `€ ${item.price.toLocaleString()}`,
      excelCellFormat: "#,##0",
    },
    {
      // The chip is screen-only: exports use value()
      title: "Status",
      key: "status",
      value: (item) => item.status.toUpperCase(),
      cell: ({ item }) => h(VChip, { size: "small" }, () => item.status),
    },
    // Give array values a value(): Excel would otherwise get the raw array
    { title: "Tags", key: "tags", value: (item) => item.tags.join(", ") },
    {
      // printable: false → not printed or exported
      title: "Actions",
      key: "actions",
      printable: false,
      sortable: false,
      advancedFilter: false,
      cell: () => h(DTActionButtons, { buttons: [{ title: "Edit", prependIcon: "mdi-pencil" }] }),
    },
  ];

  const options = {
    itemsPerPage: 5,
    header: {
      // Props for the Print / Excel / CSV / PDF menu items
      export: { buttons: { disabled: false } },
    },
  };

  const data = ref<Car[]>(cars);
</script>

<template>
  <DataTable id="docs-export" :data="data" :headers="headers" :options="options" />
</template>
