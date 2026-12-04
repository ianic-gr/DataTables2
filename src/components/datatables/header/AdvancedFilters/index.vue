<script setup lang="ts">
  import { createReusableTemplate } from "@vueuse/core";
  import { useAdvancedFilters } from "@/composables/useAdvancedFilters";

  const { advancedFiltersItems, advancedFiltersDialog, activeAdvancedFilters } = useAdvancedFilters();
  const [DefineTemplate, ReuseTemplate] = createReusableTemplate();

  interface Props {
    responsiveHeader: boolean;
  }
  defineProps<Props>();
</script>

<template>
  <div class="d-flex align-center" style="gap: 0.5rem">
    <DefineTemplate>
      <v-btn
        v-for="(item, i) in advancedFiltersItems"
        :key="i"
        :color="activeAdvancedFilters ? 'primary' : 'dark'"
        density="comfortable"
        icon
        variant="text"
        v-bind="item"
      >
        <v-icon :icon="item.prependIcon" />
      </v-btn>
    </DefineTemplate>

    <v-badge v-if="activeAdvancedFilters" color="primary" :content="activeAdvancedFilters">
      <ReuseTemplate />
    </v-badge>

    <div v-else>
      <ReuseTemplate />
    </div>

    <DatatablesHeaderAdvancedFiltersDialog v-model="advancedFiltersDialog" :show-selected="!responsiveHeader" />
  </div>
</template>
