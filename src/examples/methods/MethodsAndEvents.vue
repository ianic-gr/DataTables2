<script setup lang="ts">
import type { ColumnDef } from "@ianicdev/datatables2";
import { brandItems, generateCars, type Car } from "@/examples/data/cars";
import { createMockApi, type MockApiParams } from "@/examples/data/mockApi";
import { useDocsLog } from "@/docs/useDocsLog"; // docs:hide

const log = useDocsLog(); // docs:hide
const fetchCars = createMockApi(generateCars(120), 300);

const headers: ColumnDef<Car>[] = [
  { title: "ID", key: "id", width: 80, advancedFilter: false },
  { title: "Brand", key: "brand", advancedFilter: { component: "select", options: { items: brandItems } } },
  { title: "Model", key: "model" },
  { title: "Horsepower", key: "horsepower", advancedFilter: { component: "comparison" } },
  { title: "Status", key: "status" },
];

const hardFilters = [
  // Server mode: the API receives the whole object; this mock API reads `query`
  { text: "Sold", value: "sold", query: { status: "sold" } },
];

const api = {
  get: (params: MockApiParams) => {
    log("api.get", params, "api"); // docs:hide
    return fetchCars(params);
  },
  returnObjectAttributesMap: { total: "meta.total" },
};

const table = ref();
const events = ref<string[]>([]);

const onEvent = (name: string) => {
  log(name); // docs:hide
  events.value.unshift(`${new Date().toLocaleTimeString()}  @${name}`);
};
</script>

<template>
  <div class="d-flex flex-wrap ga-2 mb-3">
    <v-btn class="text-none" size="small" variant="tonal" @click="table.refetchData()">refetchData()</v-btn>
    <v-btn
      class="text-none"
      size="small"
      variant="tonal"
      @click="table.refetchData({ state: { page: 1, sortBy: [{ key: 'horsepower', order: 'desc' }] } })"
    >
      refetchData({ state: { page: 1, sortBy: horsepower desc } })
    </v-btn>
    <v-btn class="text-none" size="small" variant="tonal" @click="table.refreshTable()">refreshTable()</v-btn>
    <v-btn
      class="text-none"
      size="small"
      variant="tonal"
      @click="table.refreshTable({ columns: { selected: ['brand', 'model'] } })"
    >
      refreshTable({ columns: { selected: [brand, model] } })
    </v-btn>
    <v-btn class="text-none" size="small" variant="tonal" @click="table.updateAdvancedFilter('brand', 'Porsche')">
      updateAdvancedFilter("brand", "Porsche")
    </v-btn>
    <v-btn class="text-none" size="small" variant="tonal" @click="table.updateAdvancedFilter('horsepower', 450, '>=')">
      updateAdvancedFilter("horsepower", 450, "&gt;=")
    </v-btn>
    <v-btn class="text-none" size="small" variant="tonal" @click="table.triggerHook('hardFilters:activate', 'sold')">
      triggerHook("hardFilters:activate", "sold")
    </v-btn>
    <v-btn class="text-none" size="small" variant="tonal" @click="table.triggerHook('hardFilters:deactivate', 'sold')">
      triggerHook("hardFilters:deactivate", "sold")
    </v-btn>
  </div>

  <DataTable
    id="docs-methods"
    ref="table"
    :headers="headers"
    :api="api"
    :hard-filters="hardFilters"
    @refresh-table="onEvent('refresh-table')"
    @refetch-data="onEvent('refetch-data')"
  />

  <v-card class="mt-3" variant="tonal">
    <v-card-subtitle class="pt-2">Emitted events</v-card-subtitle>
    <v-card-text>
      <pre v-if="events.length" class="text-caption">{{ events.join("\n") }}</pre>
      <span v-else class="text-caption text-medium-emphasis">Click a button above or the header's refresh button.</span>
    </v-card-text>
  </v-card>
</template>
