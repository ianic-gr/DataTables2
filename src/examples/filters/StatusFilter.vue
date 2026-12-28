<script setup lang="ts">
  /**
   * A custom advanced-filter field. The filter dialog binds:
   * - v-model            → the filter value
   * - v-model:comparison → the operator (unused here)
   * - label, variant, clearable, and everything in `advancedFilter.options`
   */
  interface Props {
    label?: string;
    items?: string[];
  }
  withDefaults(defineProps<Props>(), {
    label: "",
    items: () => [],
  });

  const model = defineModel<string[] | null>();
</script>

<template>
  <div class="mb-4">
    <div class="text-body-small text-medium-emphasis mb-1">{{ label }}</div>

    <v-btn-toggle
      v-model="model"
      color="primary"
      density="comfortable"
      divided
      multiple
      variant="outlined"
    >
      <v-btn v-for="item in items" :key="item" class="text-none" :value="item">{{ item }}</v-btn>
    </v-btn-toggle>
  </div>
</template>
