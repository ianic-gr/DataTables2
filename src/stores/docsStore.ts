import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { ref } from "vue";
import { toDebugJson } from "@/docs/debugFormat";

export type DocsThemeChoice = "light" | "dark" | "system";

export type DocsLogSource = "state" | "event" | "api" | "log";

export interface DocsLogEntry {
  id: number;
  time: string;
  source: DocsLogSource;
  label: string;
  payload?: string;
}

const MAX_ENTRIES = 200;

/**
 * State of the documentation app (not part of the library): the theme choice, the global debug switch
 * and a log per example table.
 */
export const useDocsStore = defineStore("docs", () => {
  // Light, dark, or follow the OS. Read by src/plugins/vuetify.ts on start to avoid a flash of the wrong theme.
  const theme = useLocalStorage<DocsThemeChoice>("docs-theme", "system");
  const debug = useLocalStorage("docs-debug", false);
  const logs = ref<Record<string, DocsLogEntry[]>>({});
  let counter = 0;

  const log = (tableId: string, source: DocsLogSource, label: string, payload?: unknown) => {
    const entries = (logs.value[tableId] ??= []);

    entries.unshift({
      id: ++counter,
      time: new Date().toLocaleTimeString(undefined, { hour12: false }),
      source,
      label,
      // Snapshot now: the payload may be mutated later
      payload: payload === undefined ? undefined : toDebugJson(payload),
    });

    if (entries.length > MAX_ENTRIES) {
      entries.length = MAX_ENTRIES;
    }
  };

  const clearLog = (tableId: string) => {
    logs.value[tableId] = [];
  };

  return {
    theme,
    debug,
    logs,
    log,
    clearLog,
  };
});
