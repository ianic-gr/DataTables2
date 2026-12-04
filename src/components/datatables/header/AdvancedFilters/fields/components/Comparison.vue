<script setup lang="ts">
  import type { Comparison } from "@/types";
  const model = defineModel<number>();
  const comparison = defineModel<Comparison>("comparison");
</script>

<template>
  <div class="d-flex align-center" style="gap: 1rem">
    <VNumberInput v-bind="$attrs" v-model="model" decimal-separator="," :precision="null" />

    <VSelect
      v-model="comparison"
      v-bind="$attrs"
      :items="['>', '<', '>=', '<=', '=']"
      label="Comparison"
      :max-width="150"
    />
  </div>
</template>
