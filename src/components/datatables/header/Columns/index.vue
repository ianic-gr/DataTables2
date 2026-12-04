<script setup lang="ts">
  import { useColumns } from "@/composables/useColumns";

  const { columnsItems, columnsRef } = useColumns();
</script>
<template>
  <div class="d-inline-block">
    <v-btn
      v-for="(item, i) in columnsItems"
      id="header-columns"
      v-bind="item"
      :key="i"
      class="text-capitalize"
      color="dark"
      density="comfortable"
      stacked
      :text="item.title"
      variant="text"
    />

    <DatatablesHeaderColumnsDialog ref="columnsRef" />
  </div>
</template>
