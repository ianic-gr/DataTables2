<script setup lang="ts">
/**
 * Debug panel of one example table: event/state log, live Pinia state,
 * persisted localStorage entry and registered hooks.
 */
import { useClipboard, useIntervalFn } from "@vueuse/core";
import { useDocsStore, type DocsLogSource } from "@/stores/docsStore";
import { useDatatablesStore } from "@/stores/DatatablesStore";
import { useDatatablesHooksStore } from "@/stores/DatatablesHooksStore";
import { toDebugJson } from "@/docs/debugFormat";
import { readTableState, removeTableState, VERSION_KEY } from "@/docs/tableStorage";

interface Props {
  tableId: string;
}
const props = defineProps<Props>();
const emit = defineEmits<{ remount: [] }>();

const docsStore = useDocsStore();
const datatablesStore = useDatatablesStore();
const hooksStore = useDatatablesHooksStore();
const { copy, copied } = useClipboard({ legacy: true });

const tab = ref<"log" | "store" | "storage" | "hooks">("log");
const sourceFilter = ref<DocsLogSource[]>(["state", "event", "api", "log"]);

const sourceColors: Record<DocsLogSource, string> = {
  state: "blue",
  event: "green",
  api: "orange",
  log: "grey",
};

const entries = computed(() =>
  (docsStore.logs[props.tableId] ?? []).filter((entry) => sourceFilter.value.includes(entry.source)),
);

const storeState = computed(() => datatablesStore.tables.find((table) => table.id === props.tableId));
const storeJson = computed(() => toDebugJson(storeState.value ?? "No state in the store. Is the table mounted?"));

// localStorage is not reactive: poll it while this panel is open.
const storageJson = ref("");
const storageVersion = ref<string | null>(null);
const readStorage = () => {
  storageJson.value = toDebugJson(readTableState(props.tableId) ?? "Nothing saved yet for this table.");
  storageVersion.value = localStorage.getItem(VERSION_KEY);
};
readStorage();
useIntervalFn(readStorage, 1000);

const hookNames = computed(() => Object.keys(hooksStore.hooks));

const resetSavedState = () => {
  removeTableState(props.tableId);
  docsStore.log(props.tableId, "log", "Saved state removed from localStorage");
  emit("remount");
  readStorage();
};
</script>

<template>
  <div class="docs-debug">
    <div class="d-flex align-center flex-wrap ga-1 px-2 pt-1">
      <v-tabs v-model="tab" density="compact" color="deep-purple">
        <v-tab value="log" class="text-none">
          Log
          <v-badge
            v-if="docsStore.logs[tableId]?.length"
            :content="docsStore.logs[tableId]!.length"
            color="deep-purple"
            inline
          />
        </v-tab>
        <v-tab value="store" class="text-none">Store state</v-tab>
        <v-tab value="storage" class="text-none">localStorage</v-tab>
        <v-tab value="hooks" class="text-none">Hooks</v-tab>
      </v-tabs>

      <v-spacer />

      <v-btn
        class="text-none"
        prepend-icon="mdi-delete-sweep-outline"
        size="small"
        text="Clear log"
        variant="text"
        @click="docsStore.clearLog(tableId)"
      />
      <v-btn
        class="text-none"
        :prepend-icon="copied ? 'mdi-check' : 'mdi-content-copy'"
        size="small"
        text="Copy state"
        variant="text"
        @click="copy(storeJson)"
      />
      <v-btn
        class="text-none"
        color="error"
        prepend-icon="mdi-eraser-variant"
        size="small"
        text="Reset saved state"
        variant="text"
        title="Remove this table from localStorage and remount it"
        @click="resetSavedState"
      />
    </div>

    <v-divider />

    <div class="pa-3">
      <template v-if="tab === 'log'">
        <v-chip-group v-model="sourceFilter" multiple column class="mb-2">
          <v-chip
            v-for="(color, source) in sourceColors"
            :key="source"
            :value="source"
            :color="color"
            filter
            size="small"
            variant="tonal"
          >
            {{ source }}
          </v-chip>
        </v-chip-group>

        <div v-if="!entries.length" class="text-body-2 text-medium-emphasis py-4 text-center">
          Nothing logged yet. Search, filter, sort or page the table to see state changes here.
        </div>

        <div v-else class="docs-debug__log">
          <details v-for="entry in entries" :key="entry.id" class="docs-debug__entry">
            <summary>
              <span class="text-medium-emphasis me-2">{{ entry.time }}</span>
              <v-chip :color="sourceColors[entry.source]" class="me-2" label size="x-small" variant="flat">
                {{ entry.source }}
              </v-chip>
              <code>{{ entry.label }}</code>
            </summary>
            <DocsCode v-if="entry.payload" :code="entry.payload" label="payload" max-height="300px" class="mt-1" />
          </details>
        </div>
      </template>

      <template v-else-if="tab === 'store'">
        <p class="text-caption text-medium-emphasis mb-2">
          Live state of this table in the <code>datatables</code> Pinia store. The library writes it to localStorage on every change.
        </p>
        <DocsCode :code="storeJson" label="useDatatablesStore().getCurrentTable(id)" max-height="400px" />
      </template>

      <template v-else-if="tab === 'storage'">
        <p class="text-caption text-medium-emphasis mb-2">
          Entry for this table in <code>localStorage["datatables-state"]</code>. Schema version
          (<code>datatables-state-v</code>): <code>{{ storageVersion ?? "not set" }}</code>. Refreshed every second.
        </p>
        <DocsCode :code="storageJson" label="localStorage" max-height="400px" />
      </template>

      <template v-else>
        <p class="text-caption text-medium-emphasis mb-2">
          Hooks are registered in one global store, so with several tables on a page the most recently mounted table owns them.
        </p>
        <div v-if="hookNames.length" class="d-flex flex-wrap ga-2">
          <v-chip v-for="name in hookNames" :key="name" label size="small">{{ name }}</v-chip>
        </div>
        <div v-else class="text-body-2 text-medium-emphasis">No hooks registered (they come from tables with hard filters).</div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.docs-debug {
  background: rgba(var(--v-theme-on-surface), 0.02);
}

.docs-debug__log {
  max-height: 360px;
  overflow: auto;
}

.docs-debug__entry {
  padding: 4px 0;
  border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  font-size: 13px;
}

.docs-debug__entry summary {
  cursor: pointer;
}
</style>
