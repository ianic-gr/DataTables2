<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, generateCars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "ID", key: "id", width: 80 },
    { title: "Car", key: "name" },
    { title: "Year", key: "year" },
    { title: "Horsepower", key: "horsepower", advancedFilter: { component: "comparison" } },
    { title: "Country", key: "dealer.country" },
  ];

  const rowCount = ref(5000);
  const data = shallowRef<Car[]>(generateCars(rowCount.value));

  const regenerate = () => {
    data.value = generateCars(rowCount.value, Date.now());
  };
</script>

<template>
  <div class="d-flex align-center ga-3 mb-3">
    <v-select
      v-model="rowCount"
      density="compact"
      hide-details
      :items="[1000, 5000, 20000, 50000]"
      label="Rows"
      style="max-width: 160px"
      variant="outlined"
    />

    <v-btn
      class="text-none"
      prepend-icon="mdi-refresh"
      text="Regenerate"
      variant="tonal"
      @click="regenerate"
    />
  </div>

  <!-- `virtual` renders v-data-table-virtual: no paging, rows render as you scroll -->
  <DataTable
    id="docs-mode-virtual"
    :data="data"
    :headers="headers"
    :options="{ height: 400 }"
    virtual
  />
</template>
