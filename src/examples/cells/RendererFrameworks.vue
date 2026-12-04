<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { useCellRendererFrameworks } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const { DTLink, DTButton, DTActionButtons } = useCellRendererFrameworks();

  const lastAction = ref("Nothing clicked yet");

  const headers: ColumnDef<Car>[] = [
    {
      // DTLink renders a RouterLink when `to` is set, an <a> otherwise
      title: "Car",
      key: "name",
      cell: ({ value, item }) =>
        h(DTLink, {
          options: { text: value, to: `/cell-renderers#car-${item.id}`, class: "font-weight-bold text-decoration-none" },
        }),
    },
    { title: "Dealer", key: "dealer.city" },
    {
      // DTButton: any v-btn prop
      title: "Reserve",
      key: "reserve",
      sortable: false,
      printable: false,
      advancedFilter: false,
      cell: ({ item }) =>
        h(DTButton, {
          options: {
            text: "Reserve",
            size: "small",
            variant: "tonal",
            color: "primary",
            disabled: item.status !== "available",
            onClick: () => (lastAction.value = `Reserved ${item.name} #${item.id}`),
          },
        }),
    },
    {
      // DTActionButtons: a ⋮ menu of v-list-item entries
      title: "Actions",
      key: "actions",
      sortable: false,
      printable: false,
      advancedFilter: false,
      cell: ({ item }) =>
        h(DTActionButtons, {
          buttons: [
            { title: "View", prependIcon: "mdi-eye", onClick: () => (lastAction.value = `View #${item.id}`) },
            { title: "Edit", prependIcon: "mdi-pencil", onClick: () => (lastAction.value = `Edit #${item.id}`) },
            {
              title: "Delete",
              prependIcon: "mdi-delete",
              class: "text-error",
              onClick: () => (lastAction.value = `Delete #${item.id}`),
            },
          ],
        }),
    },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <v-alert class="mb-3" density="compact" icon="mdi-gesture-tap" variant="tonal">{{ lastAction }}</v-alert>
  <DataTable id="docs-cells-renderers" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
