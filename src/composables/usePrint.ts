import type { DataItem, DownloadModalRef, ResolvedTableProps, TableRef } from "@/types";
import print from "print-js";
import { escapeKeyString } from "@/utils/escapeKeyString";
import { getValueByStringPath } from "@/utils/getValueByStringPath";

export function usePrint() {
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const tableRef = inject<TableRef>("tableRef")!;
  const downloadModal = inject<DownloadModalRef>("downloadModal")!;

  const tableHeaders = computed(() => {
    return table_props.headers.filter((header) => header.printable !== false);
  });

  const printTable = async () => {
    downloadModal.value = true;

    const items = (await tableRef.value?.getItemsForPrint()) ?? [];
    const rows: Record<string, unknown>[] = [];

    items.forEach((item: DataItem) => {
      const row: Record<string, unknown> = {};
      for (const header of tableHeaders.value) {
        if (header.value) {
          row[escapeKeyString(header.key)] = header.value(item);
        } else {
          row[escapeKeyString(header.key)] = getValueByStringPath(item, header.key) ?? "";
        }
      }
      rows.push(row); // Move this line outside the inner loop
    });

    print({
      printable: rows,
      type: "json",
      properties: tableHeaders.value.map((header) => {
        return {
          field: escapeKeyString(header.key),
          displayName: header.title ?? header.key,
        };
      }),
    });

    downloadModal.value = false;
  };

  return { printTable };
}
