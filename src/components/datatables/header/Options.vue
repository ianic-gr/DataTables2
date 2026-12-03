<script setup lang="ts">
import type { MenuItem, PluginOptions, ResolvedTableProps } from "@/types";
import { useI18n } from "vue-i18n";
import { usePrint } from "@/composables/usePrint";
import { useDownload } from "@/composables/useDownload";
import { useRefreshTable } from "@/composables/useRefreshTable";
import { useColumns } from "@/composables/useColumns";

const table_props = inject<ResolvedTableProps>("table_props")!;
const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

interface Props {
  responsiveHeader: boolean;
}
const props = defineProps<Props>();

const { t } = useI18n();
const { printTable } = usePrint();
const { downloadItems } = useDownload();
const { refreshTableItems } = useRefreshTable();
const { columnsItems, columnsRef } = useColumns();

const menu = ref(false);
const clearDataDialog = ref(false);

const items = computed<MenuItem[]>(() => [
  ...(props.responsiveHeader ? columnsItems.value : []),
  {
    title: t("$datatables.print"),
    onClick: printTable,
    prependIcon: datatablesPluginOptions.header.icons.print,
    ...(table_props.options.header || undefined)?.export?.buttons,
  },
  ...(props.responsiveHeader ? downloadItems.value : []),
  ...(props.responsiveHeader ? refreshTableItems.value : []),
  ...(table_props.options?.globalButtons ?? []),
  {
    title: t("$datatables.clearData.button"),
    onClick: () => (clearDataDialog.value = true),
    prependIcon: datatablesPluginOptions.header.icons.eraser,
    baseColor: "error",
  },
]);
</script>

<template>
  <v-menu v-model="menu" :close-on-content-click="false" location="bottom end">
    <template #activator="{ props: menuProps }">
      <v-btn
        id="header-options"
        :prepend-icon="datatablesPluginOptions.header.icons.options"
        :text="$t('$datatables.more')"
        variant="text"
        density="comfortable"
        color="dark"
        stacked
        class="text-capitalize"
        v-bind="menuProps"
      />
    </template>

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

  <DatatablesHeaderClearDataDialog v-model:dialog="clearDataDialog" />
  <DatatablesHeaderColumnsDialog v-if="responsiveHeader" ref="columnsRef" />
</template>
