<script setup lang="ts">
  import type { PluginOptions, ResolvedTableProps } from "@/types";
  import { watchDebounced } from "@vueuse/core";
  import { useTemplateRef } from "vue";
  import { useTableState } from "@/composables/useTableState";
  import { useDatatablesStore } from "@/stores/DatatablesStore";

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const { setData } = useDatatablesStore();
  const { searchState } = useTableState();

  const search = ref<string | null>(null);
  const menu = ref(false);
  const searchField = useTemplateRef("searchField"); // Add template ref for the text field

  const searchActive = computed(() => {
    return searchState.value;
  });

  watchDebounced(
    search,
    (v) => {
      setData({
        table_id: table_props.id,
        name: "search",
        value: { query: v },
      });
    },
    { debounce: 1000, maxWait: 5000 },
  );

  watch(menu, (isOpen) => {
    if (isOpen) {
      setTimeout(() => {
        searchField.value?.focus();
      }, 250);
    }
  });

  onMounted(() => {
    search.value = searchState.value;
  });

  // Follow search changes made outside the field, e.g. refetchData({ state: { search } })
  watch(searchState, (value) => {
    if (value !== search.value) search.value = value;
  });
</script>

<template>
  <v-menu v-model="menu" :close-on-content-click="false" location="bottom center">
    <template #activator="{ props }">
      <v-btn
        class="text-capitalize"
        :color="searchActive ? 'primary' : 'dark'"
        density="comfortable"
        :prepend-icon="datatablesPluginOptions.header.icons.search"
        stacked
        :text="$t('$datatables.search')"
        variant="text"
        v-bind="props"
      />
    </template>

    <v-card min-width="300">
      <v-card-text>
        <v-text-field
          ref="searchField"
          v-model="search"
          clearable
          density="comfortable"
          hide-details
          :label="$t('$datatables.search')"
          :prepend-inner-icon="datatablesPluginOptions.header.icons.search"
          variant="outlined"
        />
      </v-card-text>
    </v-card>
  </v-menu>
</template>
