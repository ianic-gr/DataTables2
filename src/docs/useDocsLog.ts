/**
 * docs/useDocsLog.ts
 *
 * Lets an example write to the debug panel of the `DocsExample` it is rendered in.
 * Lines that contain `docs:hide` are left out of the code shown on the page, so mark
 * every call with it to keep the shown code copy-pasteable.
 */

import { inject } from "vue";
import { type DocsLogSource, useDocsStore } from "@/stores/docsStore";

export const DOCS_TABLE_ID = Symbol("docsTableId");

export function useDocsLog() {
  const tableId = inject<string>(DOCS_TABLE_ID, "unknown");
  const docsStore = useDocsStore();

  return (label: string, payload?: unknown, source: DocsLogSource = "event") => {
    docsStore.log(tableId, source, label, payload);
  };
}
