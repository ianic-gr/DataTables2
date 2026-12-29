<script setup lang="ts">
  import type { RouterLinkProps } from "vue-router";
  import { safeLinkProps } from "@/utils/safeLinkProps";

  export interface Props {
    options?: Record<string, unknown> & Partial<RouterLinkProps>;
  }
  withDefaults(defineProps<Props>(), {
    options: () => ({ to: "#" }),
  });
</script>

<template>
  <v-btn v-bind="safeLinkProps(options)" />
</template>
