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
  <div>
    <RouterLink v-if="options.to" v-bind="options as RouterLinkProps">
      {{ options.text }}
    </RouterLink>

    <a v-else v-bind="safeLinkProps(options)">{{ options.text }}</a>
  </div>
</template>
