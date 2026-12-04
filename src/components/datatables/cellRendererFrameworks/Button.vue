<script setup lang="ts">
  import type { RouterLinkProps } from "vue-router";

  export interface Props {
    options?: Record<string, unknown> & Partial<RouterLinkProps>;
  }
  withDefaults(defineProps<Props>(), {
    options: () => ({ to: "#" }),
  });
</script>

<template>
  <v-btn v-bind="options" />
</template>
