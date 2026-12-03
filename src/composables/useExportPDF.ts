import { inject, computed } from "vue";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { getValueByStringPath } from "@/utils/getValueByStringPath";
import { getCurrentFormattedDate } from "@/utils/getCurrentFormattedDate";
import "../assets/fonts/roboto-normal";
import type { DataItem, DownloadModalRef, ResolvedTableProps, TableRef } from "@/types";

const BRAND_BLUE: [number, number, number] = [41, 128, 186]; // 0.16, 0.5, 0.73 * 255
const ROW_GRAY: [number, number, number] = [245, 245, 245]; // 0.96 * 255

export function useExportPDF() {
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const tableRef = inject<TableRef>("tableRef")!;
  const downloadModal = inject<DownloadModalRef>("downloadModal")!;

  const tableHeaders = computed(() => {
    return table_props.headers.filter((header) => header.printable !== false);
  });

  const exportPDF = async () => {
    downloadModal.value = true;

    const items = (await tableRef.value?.getItemsForPrint()) ?? [];

    const doc = new jsPDF({
      orientation: "portrait",
    });

    items.forEach((item: DataItem, index: number) => {
      if (index > 0) {
        doc.addPage();
      }

      const body = tableHeaders.value.map((header) => {
        const value = header.value ? header.value(item) : (getValueByStringPath(item, header.key) ?? "");
        return [header.title ?? "", String(value)];
      });

      // Heading per item — same font as the table, no bold (no bold file registered)
      doc.setFont("roboto", "normal");
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text(`${table_props.id} — ${index + 1}/${items.length}`, 14, 14);

      autoTable(doc, {
        startY: 20,
        theme: "plain", // don't fight a built-in theme; we color everything explicitly
        styles: {
          font: "roboto",
          fontStyle: "normal", // only registered weight — never "bold" here
          fontSize: 9,
          cellPadding: 3,
          lineColor: [220, 220, 220],
          lineWidth: 0.1,
        },
        columnStyles: {
          0: {
            cellWidth: 50,
            fillColor: BRAND_BLUE,
            textColor: [255, 255, 255], // white label text on blue, like your header row
          },
          1: {
            cellWidth: "auto",
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
          },
        },
        alternateRowStyles: {
          // applies to the value column's row background on alternating rows
          fillColor: ROW_GRAY,
        },
        margin: { top: 20, left: 14, right: 14, bottom: 14 },
        body,
      });
    });

    doc.save(`${table_props.id}_${getCurrentFormattedDate()}.pdf`);
    downloadModal.value = false;
  };

  return { exportPDF };
}
