<script setup lang="ts">
import type { BuiltInFilterComponent, FilterQuery, PluginOptions, ResolvedTableProps } from "@/types";
import { getAdvancedFilter } from "@/utils/getAdvancedFilter";
import { useTableState } from "@/composables/useTableState";
import type { Component } from "vue";
import { VTextField, VAutocomplete, VNumberInput } from "vuetify/components";

const table_props = inject<ResolvedTableProps>("table_props")!;
const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

const advancedFiltersData = defineModel<FilterQuery>({ default: () => ({}) });
const emit = defineEmits(["closeDialog", "save"]);

const { tableState } = useTableState();

const defaultFilterComponents: Record<BuiltInFilterComponent, Component> = {
  textfield: VTextField,
  select: VAutocomplete,
  number: VNumberInput,
  datepicker: defineAsyncComponent(
    () => import("@/components/datatables/header/AdvancedFilters/fields/components/Datepicker.vue"),
  ),
  comparison: defineAsyncComponent(
    () => import("@/components/datatables/header/AdvancedFilters/fields/components/Comparison.vue"),
  ),
};

const advancedFilterHeaders = computed(() => {
  return table_props.headers.filter((header) => {
    const isColumnActive = tableState.value.options.columns?.selected?.includes(header.key);
    return header.advancedFilter !== false && isColumnActive;
  });
});

const getComponent = (comp?: BuiltInFilterComponent | Component): Component => {
  if (!comp) return defaultFilterComponents["textfield"];
  return typeof comp === "string" ? defaultFilterComponents[comp] : comp;
};

watch(
  advancedFilterHeaders,
  (v) => {
    v.forEach((item) => {
      const filterKey = getAdvancedFilter(item)?.key ?? item.key;

      if (!Object.hasOwn(advancedFiltersData.value, filterKey)) {
        advancedFiltersData.value[filterKey] = {
          comparison: "=",
          value: null,
        };
      }
    });
  },
  { immediate: true },
);

onMounted(async () => await table_props.options.advancedFilters?.onMounted?.());
</script>

<template>
  <v-card rounded="lg">
    <v-card-title class="d-flex justify-space-between align-center">
      <div class="text-medium-emphasis ps-2">
        {{ $t("$datatables.advancedFilters") }}
      </div>

      <v-btn :icon="datatablesPluginOptions.header.icons.close" variant="text" @click="emit('closeDialog')" />
    </v-card-title>

    <v-divider />

    <v-card-text class="overflow-auto pt-8">
      <div
        v-for="(header, i) in advancedFilterHeaders"
        :id="`advanced-filter-${header.key}`"
        :key="`filter-${i}`"
        :class="`advanced-filter advanced-filter--${header.key}`"
      >
        <component
          :is="getComponent(getAdvancedFilter(header)?.component)"
          v-model="advancedFiltersData[getAdvancedFilter(header)?.key ?? header.key]!.value"
          v-model:comparison="advancedFiltersData[getAdvancedFilter(header)?.key ?? header.key]!.comparison"
          v-bind="getAdvancedFilter(header)?.options"
          :label="header.title"
          variant="underlined"
          clearable
        />
      </div>
    </v-card-text>

    <v-divider class="mt-2" />

    <v-card-actions class="my-2 d-flex justify-end">
      <v-btn class="text-none" :text="$t('$datatables.cancel')" @click="emit('closeDialog')" />

      <v-btn class="text-none" color="primary" :text="$t('$datatables.submit')" variant="flat" @click="emit('save')" />
    </v-card-actions>
  </v-card>
</template>
