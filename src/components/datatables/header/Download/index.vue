<script setup lang="ts">
  import type { PluginOptions } from "@/types";
  import { useI18n } from "vue-i18n";

  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;
  const { t } = useI18n();
  const menu = ref(false);
</script>

<template>
  <v-menu v-model="menu" :close-on-content-click="false" location="bottom center">
    <template #activator="{ props }">
      <v-btn
        id="header-download"
        class="text-capitalize"
        color="dark"
        density="comfortable"
        :prepend-icon="datatablesPluginOptions.header.icons.download"
        stacked
        :text="t('$datatables.download')"
        variant="text"
        v-bind="props"
      />
    </template>

    <DatatablesHeaderDownloadList />
  </v-menu>
</template>
