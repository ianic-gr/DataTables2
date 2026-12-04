<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { useDocsLog } from "@/docs/useDocsLog"; // docs:hide
  import { brandItems, type Car, generateCars } from "@/examples/data/cars";
  import { createMockApi, type MockApiParams } from "@/examples/data/mockApi";

  const log = useDocsLog(); // docs:hide

  // Stands in for your backend: replace with axios/fetch
  const fetchCars = createMockApi(generateCars(240));

  const headers: ColumnDef<Car>[] = [
    { title: "ID", key: "id", width: 80, advancedFilter: false },
    { title: "Brand", key: "brand", advancedFilter: { component: "select", options: { items: brandItems, multiple: true } } },
    { title: "Model", key: "model" },
    { title: "Horsepower", key: "horsepower", advancedFilter: { component: "comparison" } },
    { title: "Price (€)", key: "price", value: (item) => item.price.toLocaleString() },
  ];

  const api = {
    async get(params: MockApiParams) {
      log("api.get → request", params, "api"); // docs:hide
      const response = await fetchCars(params);
      log("api.get ← response", { total: response.meta.total, rows: response.data.length }, "api"); // docs:hide
      return response; // { data: Car[], meta: { total } }
    },
    // Where the rows and the total are in the response
    returnObjectAttributesMap: { data: "data", total: "meta.total" },
  };
</script>

<template>
  <DataTable id="docs-mode-server" :api="api" :headers="headers" />
</template>
