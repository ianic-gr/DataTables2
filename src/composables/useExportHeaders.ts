import type { Header, ResolvedTableProps } from "@/types";
import { computed, inject } from "vue";
import { useTableState } from "@/composables/useTableState";

/**
 * Columns used by print and every export: the columns the user has enabled, in the order they arranged them
 * in the Columns dialog, minus those marked `printable: false`.
 * Falls back to the non-hidden headers in their declared order while the column state is not set up yet.
 */
export function useExportHeaders() {
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const { tableState } = useTableState();

  return computed<Header[]>(() => {
    const columns = tableState.value?.options?.columns;

    const headers = columns?.sorted?.length
      ? columns.sorted
          .filter((key) => columns.selected?.includes(key))
          .map((key) => table_props.headers.find((header) => header.key === key))
          .filter((header): header is Header => header !== undefined)
      : table_props.headers.filter((header) => !header.hidden);

    return headers.filter((header) => header.printable !== false);
  });
}
