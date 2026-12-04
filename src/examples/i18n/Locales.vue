<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import { useI18n } from "vue-i18n";
  import { type Car, cars } from "@/examples/data/cars";

  // The table follows the vue-i18n global locale
  const { locale } = useI18n();

  const headers: ColumnDef<Car>[] = [
    { title: "Car", key: "name" },
    { title: "Year", key: "year" },
    { title: "Listed", key: "listedAt", advancedFilter: { component: "datepicker" }, value: (item) => item.listedAt.slice(0, 10) },
  ];

  const data = ref<Car[]>(cars);
</script>

<template>
  <v-btn-toggle
    v-model="locale"
    class="mb-3"
    color="primary"
    density="compact"
    mandatory
    variant="outlined"
  >
    <v-btn class="text-none" value="en">English</v-btn>
    <v-btn class="text-none" value="el">Ελληνικά</v-btn>
    <v-btn class="text-none" value="de">Deutsch</v-btn>
    <v-btn class="text-none" value="pt">Português</v-btn>
  </v-btn-toggle>

  <DataTable id="docs-i18n" :data="data" :headers="headers" :options="{ itemsPerPage: 5 }" />
</template>
