<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { type Car, cars } from "@/examples/data/cars";

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    { title: "Brand", key: "brand" },
    { title: "Engine", key: "engine" },
    { title: "Status", key: "status" },
  ];

  const hardFilters = ref([
    {
      text: "Available",
      value: "available", // stable id: keeps saved selections valid when you reorder
      active: true, // selected on first load
      prependIcon: "mdi-check-circle-outline", // any VChip prop
      args: { status: { value: "available" } }, // client-side filter, same shape as advanced filters
    },
    {
      text: "V8 only",
      value: "v8",
      args: { engine: { value: "V8" } },
    },
    {
      text: "German brands",
      value: "german",
      args: { brand: { value: ["BMW", "Audi", "Porsche"] } }, // an array means "equals any"
      query: { origin: "de" }, // only read by server-mode APIs
    },
  ]);

  const data = ref<Car[]>(cars);
  const table = ref();

  const toggle = (id: string, on: boolean) => {
    table.value.triggerHook(on ? "hardFilters:activate" : "hardFilters:deactivate", id);
  };
</script>

<template>
  <div class="d-flex flex-wrap ga-2 mb-3">
    <v-btn class="text-none" size="small" variant="tonal" @click="toggle('v8', true)">
      triggerHook("hardFilters:activate", "v8")
    </v-btn>

    <v-btn class="text-none" size="small" variant="tonal" @click="toggle('v8', false)">
      triggerHook("hardFilters:deactivate", "v8")
    </v-btn>
  </div>

  <DataTable
    id="docs-hard-filters"
    ref="table"
    :data="data"
    :hard-filters="hardFilters"
    :headers="headers"
    :options="{ itemsPerPage: 5 }"
  />
</template>
