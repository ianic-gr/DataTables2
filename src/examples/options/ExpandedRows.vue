<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";
  import CarDetails from "./CarDetails.vue";
  import HeaderToolbar from "./HeaderToolbar.vue";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    { title: "Year", key: "year" },
    { title: "Status", key: "status" },
  ];

  const lastClicked = ref("");

  const options = {
    // Any v-data-table prop
    itemsPerPage: 5,
    density: "comfortable",
    hover: true,
    // Expandable rows
    showExpand: true,
    expandedRowRenderer: markRaw(CarDetails),
    header: {
      components: { toolbar: markRaw(HeaderToolbar) },
    },
    // Extra entries in the header's "More" (⋮) menu
    globalButtons: [
      { title: "Import cars", prependIcon: "mdi-upload", onClick: () => (lastClicked.value = "Import cars") },
      { title: "Open settings", prependIcon: "mdi-cog-outline", onClick: () => (lastClicked.value = "Open settings") },
    ],
  };

  const data = ref<Car[]>(cars);
</script>

<template>
  <v-alert v-if="lastClicked" class="mb-3" density="compact" variant="tonal">Clicked: {{ lastClicked }}</v-alert>
  <DataTable id="docs-options-expanded" :data="data" :headers="headers" :options="options" />
</template>
