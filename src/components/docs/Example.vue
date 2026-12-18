<script setup lang="ts">
  /**
   * A live example: the rendered component, its source and a debug panel.
   *
   * Usage in a page:
   *   import Basic from "@/examples/intro/Basic.vue";
   *   import basicCode from "@/examples/intro/Basic.vue?raw";
   *   <DocsExample title="Basic" table-id="docs-basic" :component="Basic" :code="basicCode" />
   *
   * `tableId` must match the `id` of the <DataTable> inside the example.
   */
  import type { Component } from "vue";
  import { toDebugJson } from "@/docs/debugFormat";
  import { DOCS_TABLE_ID } from "@/docs/useDocsLog";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import { useDocsStore } from "@/stores/docsStore";

  interface ExtraFile {
    label: string;
    code: string;
  }

  interface Props {
    title: string;
    tableId: string;
    component: Component;
    code: string;
    /** Label of the main source tab. */
    fileName?: string;
    /** Other files the example uses (data, child components...). */
    files?: ExtraFile[];
  }
  const props = withDefaults(defineProps<Props>(), {
    fileName: "Example.vue",
    files: () => [],
  });

  const docsStore = useDocsStore();
  const datatablesStore = useDatatablesStore();

  const mountKey = ref(0);
  const showCode = ref(false);
  const showDebug = ref(docsStore.debug);
  const codeTab = ref(0);

  watch(
    () => docsStore.debug,
    (debug) => (showDebug.value = debug),
  );

  const anchor = computed(() => props.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));

  /** Lines marked `docs:hide` only feed the debug panel; keep them out of the shown code. */
  const stripDocsLines = (code: string) =>
    code
      .split("\n")
      .filter((line) => !line.includes("docs:hide"))
      .join("\n");

  const sources = computed<ExtraFile[]>(() => [
    { label: props.fileName, code: stripDocsLines(props.code) },
    ...props.files.map((file) => ({ ...file, code: stripDocsLines(file.code) })),
  ]);

  const remount = () => {
    mountKey.value++;
    docsStore.log(props.tableId, "log", "Example remounted");
  };

  // Log every change of the table's store state, section by section.
  const tableState = computed(() => datatablesStore.tables.find((table) => table.id === props.tableId));
  const watchedSections = {
    "search": () => tableState.value?.search,
    "advancedFilters": () => tableState.value?.advancedFilters,
    "hardFilters": () => tableState.value?.hardFilters,
    "options.columns": () => tableState.value?.options.columns,
    "options.state": () => tableState.value?.options.state,
  };

  for (const [section, getter] of Object.entries(watchedSections)) {
    watch(
      () => toDebugJson(getter(), 0),
      (value, oldValue) => {
        if (value === oldValue || value === "undefined") return;
        docsStore.log(props.tableId, "state", section, getter());
      },
    );
  }

  provide(DOCS_TABLE_ID, props.tableId);
</script>

<template>
  <section class="docs-example my-8">
    <DocsHeading :id="anchor" :level="3">{{ title }}</DocsHeading>

    <div v-if="$slots.default" class="docs-prose mb-4">
      <slot />
    </div>

    <v-card class="docs-example__card" rounded="lg" variant="outlined">
      <v-toolbar class="docs-example__toolbar px-2" color="transparent" density="compact">
        <span class="docs-example__file text-medium-emphasis docs-mono ms-2 text-truncate">{{ fileName }}</span>

        <v-chip
          class="docs-mono ms-2 d-none d-sm-flex"
          label
          size="x-small"
          title="Table id"
          variant="tonal"
        >
          #{{ tableId }}
        </v-chip>

        <v-spacer />

        <v-tooltip location="top" text="Remount example">
          <template #activator="{ props: tip }">
            <v-btn
              v-bind="tip"
              icon="mdi-refresh"
              size="small"
              variant="text"
              @click="remount"
            />
          </template>
        </v-tooltip>

        <v-tooltip location="top" :text="showDebug ? 'Hide debug panel' : 'Debug: log, store state, localStorage & hooks'">
          <template #activator="{ props: tip }">
            <v-btn
              v-bind="tip"
              :active="showDebug"
              icon="mdi-bug-outline"
              size="small"
              variant="text"
              @click="showDebug = !showDebug"
            />
          </template>
        </v-tooltip>

        <v-tooltip location="top" :text="showCode ? 'Hide source' : 'View source'">
          <template #activator="{ props: tip }">
            <v-btn
              v-bind="tip"
              :active="showCode"
              icon="mdi-code-tags"
              size="small"
              variant="text"
              @click="showCode = !showCode"
            />
          </template>
        </v-tooltip>
      </v-toolbar>

      <v-expand-transition>
        <div v-if="showCode" class="docs-example__code">
          <v-divider />

          <v-tabs v-model="codeTab" class="px-2" color="primary" density="compact">
            <v-tab
              v-for="(source, i) in sources"
              :key="source.label"
              class="text-none"
              :value="i"
            >
              {{ source.label }}
            </v-tab>
          </v-tabs>

          <v-divider />

          <DocsCode :code="sources[codeTab]!.code" flat max-height="560px" />
        </div>
      </v-expand-transition>

      <v-divider />

      <div class="pa-4 pa-sm-6 docs-example__preview">
        <component :is="component" :key="mountKey" />
      </div>

      <v-expand-transition>
        <div v-if="showDebug">
          <v-divider />
          <DocsDebugPanel :table-id="tableId" @remount="remount" />
        </div>
      </v-expand-transition>
    </v-card>
  </section>
</template>

<style scoped>
.docs-example__preview {
  background: rgb(var(--v-theme-surface));
}
</style>
