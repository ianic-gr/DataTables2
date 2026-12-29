<script setup lang="ts">
  import type { MenuItem, PluginOptions } from "@/types";
  import { computed } from "vue";
  import { safeLinkProps } from "@/utils/safeLinkProps";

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
  <v-btn :icon="datatablesPluginOptions?.header.icons.options" size="small" variant="text">
    <v-icon />

    <v-menu activator="parent" class="action-buttons" location="bottom end" offset="4">
      <v-list
        bg-color="surface-light"
        class="options-list d-flex flex-column ga-1 pa-1"
        density="compact"
        rounded="lg"
        slim
        variant="text"
      >
        <v-list-item
          v-for="(item, i) in items"
          v-bind="safeLinkProps(item)"
          :key="i"
          link
          rounded="lg"
        />
      </v-list>
    </v-menu>
  </v-btn>
</template>
