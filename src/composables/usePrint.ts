import type { DataItem, DownloadModalRef, TableRef } from "@/types";
import _ from "lodash";
import print from "print-js";
import { useExportHeaders } from "@/composables/useExportHeaders";
import { escapeKeyString } from "@/utils/escapeKeyString";
import { getValueByStringPath } from "@/utils/getValueByStringPath";

export function usePrint() {
  const tableRef = inject<TableRef>("tableRef")!;
  const downloadModal = inject<DownloadModalRef>("downloadModal")!;

  const tableHeaders = useExportHeaders();

  const printTable = async () => {
    downloadModal.value = true;

    const items = (await tableRef.value?.getItemsForPrint()) ?? [];
    const rows: Record<string, string>[] = [];

    items.forEach((item: DataItem) => {
      const row: Record<string, string> = {};
      for (const header of tableHeaders.value) {
        const value = header.value ? header.value(item) : getValueByStringPath(item, header.key);

        // print-js puts values and titles into innerHTML as they are, so escape them here
        row[escapeKeyString(header.key)] = _.escape(value as string);
      }
      rows.push(row); // Move this line outside the inner loop
    });

    print({
      printable: rows,
      type: "json",
      properties: tableHeaders.value.map((header) => {
        return {
          field: escapeKeyString(header.key),
          displayName: _.escape(header.title ?? header.key),
        };
      }),
    });

    downloadModal.value = false;
  };

  return { printTable };
}
