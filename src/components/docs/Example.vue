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
  <v-card
    :id="anchor"
    border
    class="docs-example mb-10"
    flat
    rounded="lg"
  >
    <div class="d-flex align-center flex-wrap ga-2 px-4 pt-3 pb-2">
      <div class="me-auto">
        <h3 class="text-h6">
          <a class="docs-anchor" :href="`#${anchor}`">{{ title }}</a>
        </h3>

        <div class="text-caption text-medium-emphasis">
          Table id: <code>{{ tableId }}</code>
        </div>
      </div>

      <v-btn
        class="text-none"
        prepend-icon="mdi-code-tags"
        size="small"
        text="Code"
        :variant="showCode ? 'tonal' : 'text'"
        @click="showCode = !showCode"
      />

      <v-btn
        class="text-none"
        :color="showDebug ? 'deep-purple' : undefined"
        prepend-icon="mdi-bug-outline"
        size="small"
        text="Debug"
        :variant="showDebug ? 'tonal' : 'text'"
        @click="showDebug = !showDebug"
      />

      <v-btn
        class="text-none"
        prepend-icon="mdi-reload"
        size="small"
        text="Remount"
        variant="text"
        @click="remount"
      />
    </div>

    <div v-if="$slots.default" class="px-4 pb-2 text-body-2 docs-prose">
      <slot />
    </div>

    <v-divider />

    <div class="pa-4 docs-example__preview">
      <component :is="component" :key="mountKey" />
    </div>

    <v-expand-transition>
      <div v-if="showCode">
        <v-divider />

        <v-tabs v-if="sources.length > 1" v-model="codeTab" color="primary" density="compact">
          <v-tab v-for="(source, i) in sources" :key="source.label" class="text-none" :value="i">
            {{ source.label }}
          </v-tab>
        </v-tabs>

        <div class="pa-3">
          <DocsCode :code="sources[codeTab]!.code" :label="sources[codeTab]!.label" />
        </div>
      </div>
    </v-expand-transition>

    <v-expand-transition>
      <div v-if="showDebug">
        <v-divider />
        <DocsDebugPanel :table-id="tableId" @remount="remount" />
      </div>
    </v-expand-transition>
  </v-card>
</template>

<style scoped>
.docs-example__preview {
  background: rgb(var(--v-theme-surface));
}

.docs-anchor {
  color: inherit;
  text-decoration: none;
}

.docs-anchor:hover::after {
  content: " #";
  color: rgb(var(--v-theme-primary));
}
</style>
