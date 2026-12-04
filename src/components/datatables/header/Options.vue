<script setup lang="ts">
  import type { MenuItem, PluginOptions, ResolvedTableProps } from "@/types";
  import { useI18n } from "vue-i18n";
  import { useColumns } from "@/composables/useColumns";
  import { useDownload } from "@/composables/useDownload";
  import { usePrint } from "@/composables/usePrint";
  import { useRefreshTable } from "@/composables/useRefreshTable";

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
        class="text-capitalize"
        color="dark"
        density="comfortable"
        :prepend-icon="datatablesPluginOptions.header.icons.options"
        stacked
        :text="$t('$datatables.more')"
        variant="text"
        v-bind="menuProps"
      />
    </template>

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
        v-bind="item"
        :key="i"
        link
        rounded="lg"
      />
    </v-list>
  </v-menu>

  <DatatablesHeaderClearDataDialog v-model:dialog="clearDataDialog" />
  <DatatablesHeaderColumnsDialog v-if="responsiveHeader" ref="columnsRef" />
</template>
