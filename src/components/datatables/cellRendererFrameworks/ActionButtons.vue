<script setup lang="ts">
import type { MenuItem, PluginOptions } from "@/types";
import { computed } from "vue";

export interface Props {
  buttons?: MenuItem[];
}
const props = withDefaults(defineProps<Props>(), {
  buttons: () => [],
});

const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions");

const items = computed(() => {
  return props.buttons ?? [{ title: "No Items" }];
});
</script>

<template>
  <v-btn :icon="datatablesPluginOptions?.header.icons.options" variant="text" size="small">
    <v-icon />
    <v-menu class="action-buttons" location="bottom end" activator="parent" offset="4">
      <v-list
        bg-color="surface-light"
        class="options-list d-flex flex-column ga-1 pa-1"
        density="compact"
        rounded="lg"
        variant="text"
        slim
      >
        <v-list-item v-for="(item, i) in items" v-bind="item" :key="i" rounded="lg" link />
      </v-list>
    </v-menu>
  </v-btn>
</template>
