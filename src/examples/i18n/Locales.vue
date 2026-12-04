<script setup lang="ts">
import type { ColumnDef } from "@ianicdev/datatables2";
import { useI18n } from "vue-i18n";
import { cars, type Car } from "@/examples/data/cars";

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
  <v-btn-toggle v-model="locale" class="mb-3" color="primary" density="compact" mandatory variant="outlined">
    <v-btn value="en" class="text-none">English</v-btn>
    <v-btn value="el" class="text-none">Ελληνικά</v-btn>
    <v-btn value="de" class="text-none">Deutsch</v-btn>
    <v-btn value="pt" class="text-none">Português</v-btn>
  </v-btn-toggle>

  <DataTable id="docs-i18n" :headers="headers" :data="data" :options="{ itemsPerPage: 5 }" />
</template>
