import type { DataItem, DownloadModalRef, ResolvedTableProps, TableRef } from "@/types";
import { download, generateCsv, mkConfig } from "export-to-csv";
import { computed, inject } from "vue";
import { getCurrentFormattedDate } from "@/utils/getCurrentFormattedDate";
import { getValueByStringPath } from "@/utils/getValueByStringPath";

export function useExportCsv() {
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const tableRef = inject<TableRef>("tableRef")!;
  const downloadModal = inject<DownloadModalRef>("downloadModal")!;

  const tableHeaders = computed(() => {
    return table_props.headers.filter((header) => header.printable !== false);
  });

  const sanitizeExportValue = (val: unknown): string | number | boolean => {
    if (val === null || val === undefined) {
      return "";
    }
    if (typeof val === "object") {
      return Array.isArray(val) ? val.join(", ") : JSON.stringify(val);
    }
    return val as string | number | boolean;
  };

  const exportCsv = async () => {
    downloadModal.value = true;

    const items = (await tableRef.value?.getItemsForPrint()) ?? [];
    const rows: Record<string, string | number | boolean>[] = [];

    items.forEach((item: DataItem) => {
      const row: Record<string, string | number | boolean> = {};
      for (const header of tableHeaders.value) {
        const raw = header.value ? header.value(item) : getValueByStringPath(item, header.key);

        row[header.key] = sanitizeExportValue(raw);
      }
      rows.push(row);
    });

    const csvConfig = mkConfig({
      filename: `${table_props.id}_${getCurrentFormattedDate()}`,
      columnHeaders: tableHeaders.value.map((header) => ({
        key: header.key,
        displayLabel: header.title ?? header.key,
      })),
    });

    const csv = generateCsv(csvConfig)(rows);
    download(csvConfig)(csv);
    downloadModal.value = false;
  };

  return { exportCsv };
}
