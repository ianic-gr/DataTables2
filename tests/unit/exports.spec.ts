import type { DataItem, Header, TableOptions, UserColumns } from "@/types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ref, shallowRef } from "vue";
import * as XLSX from "xlsx";
import { useDownload } from "@/composables/useDownload";
import { useExportExcel } from "@/composables/useExportExcel";
import { useExportHeaders } from "@/composables/useExportHeaders";
import { useExportPDF } from "@/composables/useExportPDF";
import { usePrint } from "@/composables/usePrint";
import { makeTableProps, withSetup } from "../helpers";

const mocks = vi.hoisted(() => ({
  saveAs: vi.fn(),
  print: vi.fn(),
  autoTable: vi.fn(),
  appendSheet: vi.fn(),
  pdf: {
    addPage: vi.fn(),
    setFont: vi.fn(),
    setFontSize: vi.fn(),
    setTextColor: vi.fn(),
    text: vi.fn(),
    save: vi.fn(),
  },
}));

vi.mock("file-saver", () => ({ saveAs: mocks.saveAs }));
vi.mock("print-js", () => ({ default: mocks.print }));
vi.mock("jspdf-autotable", () => ({ autoTable: mocks.autoTable }));
vi.mock("jspdf", () => ({
  jsPDF: Object.assign(
    vi.fn(function () {
      return mocks.pdf;
    }),
    { API: { events: [] } },
  ),
}));
vi.mock("xlsx", async (importOriginal) => {
  const actual = await importOriginal<typeof XLSX>();
  mocks.appendSheet.mockImplementation(actual.utils.book_append_sheet);
  return { ...actual, utils: { ...actual.utils, book_append_sheet: mocks.appendSheet } };
});

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "owner.name", title: "Owner", width: 30 },
  { key: "full", title: "Full name", value: (item) => `${item.make} ${item.model}` },
  { key: "price", title: "Price", excelCellFormat: "#,##0.00", value: (item) => `€${item.price}` },
  { key: "sold", title: "Sold", excelCellFormat: "dd/mm/yyyy" },
  { key: "actions", title: "Actions", printable: false },
];

const items: DataItem[] = [
  { make: "Audi", model: "A4", owner: { name: "Anna" }, price: "30000.5", sold: "2024-01-10T00:00:00Z", actions: "x" },
  { make: "BMW", model: "X5", owner: null, price: null, sold: "not a date", actions: "x" },
];

function setup<T>(
  composable: () => T,
  { rows = items, options = {} as TableOptions, columns = undefined as UserColumns | undefined, tableHeaders = headers } = {},
) {
  const downloadModal = ref(false);
  const getItemsForPrint = vi.fn(async () => rows);
  const tableRef = shallowRef({ getItemsForPrint });
  const ctx = withSetup(composable, {
    tableProps: makeTableProps({ id: "cars", headers: tableHeaders, options }),
    provide: { tableRef, downloadModal },
  });
  if (columns) {
    ctx.store.setData({ table_id: "cars", name: "options", value: { columns } });
  }
  return { ...ctx, downloadModal, getItemsForPrint };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2025, 5, 9));
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("useExportExcel", () => {
  const exportSheet = async (rows = items) => {
    const { result, downloadModal } = setup(() => useExportExcel(), { rows });
    await result.exportExcel();
    const sheet = mocks.appendSheet.mock.calls[0]![1] as XLSX.WorkSheet;
    return { sheet, downloadModal };
  };

  it("saves an .xlsx file named after the table and today's date", async () => {
    const { downloadModal } = await exportSheet();

    const [blob, filename] = mocks.saveAs.mock.calls[0]!;
    expect(filename).toBe("cars_2025-06-09.xlsx");
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    expect(downloadModal.value).toBe(false);
  });

  it("writes a header row and leaves out columns that are not printable", async () => {
    const { sheet } = await exportSheet();
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true });

    expect(rows[0]).toEqual(["Make", "Owner", "Full name", "Price", "Sold"]);
    expect(rows[1]!.slice(0, 3)).toEqual(["Audi", "Anna", "Audi A4"]);
    expect(rows[2]!.slice(0, 3)).toEqual(["BMW", "", "BMW X5"]);
  });

  it("uses the raw value and the cell format for excelCellFormat columns", async () => {
    const { sheet } = await exportSheet();

    // Number format: "30000.5" becomes a number, value() is ignored
    expect(sheet.D2).toMatchObject({ t: "n", v: 30_000.5, z: "#,##0.00" });
    // Date format: the ISO string becomes a real date
    expect(sheet.E2.t).toBe("d");
    expect(new Date(sheet.E2.v).toISOString()).toBe("2024-01-10T00:00:00.000Z");
    expect(sheet.E2.z).toBe("dd/mm/yyyy");
  });

  it("keeps values that cannot be converted and skips empty cells", async () => {
    const { sheet } = await exportSheet();

    expect(sheet.E3).toMatchObject({ t: "s", v: "not a date" });
    expect(sheet.D3?.z).toBeUndefined();
  });

  it("sizes columns from the header, the data and the column width", async () => {
    const wide: DataItem[] = [{ make: "A".repeat(40), model: "", owner: { name: "x" }, price: 1, sold: "" }];
    const { sheet } = await exportSheet(wide);

    expect(sheet["!cols"]!.map((c) => c.wch)).toEqual([45, 30, 46, 15, 15]);
  });

  it("logs errors and still closes the download dialog", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result, downloadModal, getItemsForPrint } = setup(() => useExportExcel());
    getItemsForPrint.mockRejectedValueOnce(new Error("boom"));

    await result.exportExcel();

    expect(error).toHaveBeenCalledWith("Error exporting Excel file:", expect.any(Error));
    expect(mocks.saveAs).not.toHaveBeenCalled();
    expect(downloadModal.value).toBe(false);
    error.mockRestore();
  });
});

describe("useExportPDF", () => {
  it("writes one page per row with label/value pairs", async () => {
    const { result, downloadModal } = setup(() => useExportPDF());
    await result.exportPDF();

    expect(mocks.pdf.addPage).toHaveBeenCalledTimes(1);
    expect(mocks.pdf.text.mock.calls.map((c) => c[0])).toEqual(["cars — 1/2", "cars — 2/2"]);

    const bodies = mocks.autoTable.mock.calls.map((c) => c[1].body);
    expect(bodies[0]).toEqual([
      ["Make", "Audi"],
      ["Owner", "Anna"],
      ["Full name", "Audi A4"],
      ["Price", "€30000.5"],
      ["Sold", "2024-01-10T00:00:00Z"],
    ]);
    expect(bodies[1][1]).toEqual(["Owner", ""]);
    expect(mocks.autoTable.mock.calls[0]![1].styles.font).toBe("roboto");

    expect(mocks.pdf.save).toHaveBeenCalledWith("cars_2025-06-09.pdf");
    expect(downloadModal.value).toBe(false);
  });

  it("saves an empty document when there are no rows", async () => {
    const { result } = setup(() => useExportPDF(), { rows: [] });
    await result.exportPDF();

    expect(mocks.autoTable).not.toHaveBeenCalled();
    expect(mocks.pdf.save).toHaveBeenCalledWith("cars_2025-06-09.pdf");
  });
});

describe("usePrint", () => {
  it("prints printable columns with escaped field names", async () => {
    const { result, downloadModal } = setup(() => usePrint());
    await result.printTable();

    const [{ printable, type, properties }] = mocks.print.mock.calls[0]!;
    expect(type).toBe("json");
    expect(properties).toEqual([
      { field: "make", displayName: "Make" },
      { field: "owner_name", displayName: "Owner" },
      { field: "full", displayName: "Full name" },
      { field: "price", displayName: "Price" },
      { field: "sold", displayName: "Sold" },
    ]);
    expect(printable[0]).toEqual({ make: "Audi", owner_name: "Anna", full: "Audi A4", price: "€30000.5", sold: "2024-01-10T00:00:00Z" });
    expect(printable[1].owner_name).toBe("");
    expect(downloadModal.value).toBe(false);
  });

  it("escapes HTML in values, value() results and titles", async () => {
    const { result } = setup(() => usePrint(), {
      rows: [{ make: "<img src=x onerror=\"alert('1')\">", model: "<b>A4</b> & co" }],
      tableHeaders: [
        { key: "make", title: "<i>Make</i>" },
        { key: "full", title: "Full", value: (item) => item.model },
      ],
    });
    await result.printTable();

    const [{ printable, properties }] = mocks.print.mock.calls[0]!;
    expect(printable).toEqual([
      { make: "&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;", full: "&lt;b&gt;A4&lt;/b&gt; &amp; co" },
    ]);
    expect(properties[0].displayName).toBe("&lt;i&gt;Make&lt;/i&gt;");
  });
});

describe("useDownload", () => {
  it("offers Excel, CSV and PDF with the configured icons", () => {
    const { result } = setup(() => useDownload());

    expect(result.downloadItems.value.map(({ title, prependIcon }) => ({ title, prependIcon }))).toEqual([
      { title: "Export Excel", prependIcon: "mdi-file-excel" },
      { title: "Export CSV", prependIcon: "mdi-file-delimited" },
      { title: "Export PDF", prependIcon: "mdi-file-pdf-box" },
    ]);
  });

  it("merges header.export.buttons into every item", () => {
    const { result } = setup(() => useDownload(), { options: { header: { export: { buttons: { disabled: true } } } } });

    expect(result.downloadItems.value.every((item) => item.disabled === true)).toBe(true);
  });

  it("runs the matching export when an item is clicked", async () => {
    const { result } = setup(() => useDownload());

    await result.downloadItems.value[2]!.onClick!();
    expect(mocks.pdf.save).toHaveBeenCalled();
  });
});

describe("useExportHeaders", () => {
  it("uses the enabled columns in the user's order and leaves out printable: false", () => {
    const { result } = setup(() => useExportHeaders(), {
      columns: { selected: ["make", "sold", "actions", "full"], sorted: ["sold", "actions", "make", "owner.name", "full", "price"] },
    });

    expect(result.value.map((h) => h.key)).toEqual(["sold", "make", "full"]);
  });

  it("falls back to the non-hidden headers before the column state is set up", () => {
    const { result } = setup(() => useExportHeaders(), {
      tableHeaders: [{ key: "id", hidden: true }, { key: "make" }, { key: "actions", printable: false }, { key: "model" }],
    });

    expect(result.value.map((h) => h.key)).toEqual(["make", "model"]);
  });

  it("follows column changes made after setup", () => {
    const { result, store } = setup(() => useExportHeaders(), { columns: { selected: ["make"], sorted: ["make", "full"] } });
    expect(result.value.map((h) => h.key)).toEqual(["make"]);

    store.setData({ table_id: "cars", name: "options", value: { columns: { selected: ["make", "full"], sorted: ["full", "make"] } } });
    expect(result.value.map((h) => h.key)).toEqual(["full", "make"]);
  });
});

describe("exports follow the user's column selection", () => {
  // Owner and Price are switched off, Full name is moved to the front
  const columns: UserColumns = {
    selected: ["make", "full", "sold", "actions"],
    sorted: ["full", "make", "owner.name", "price", "sold", "actions"],
  };

  it("Excel", async () => {
    const { result } = setup(() => useExportExcel(), { columns });
    await result.exportExcel();
    const sheet = mocks.appendSheet.mock.calls[0]![1] as XLSX.WorkSheet;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true });

    expect(rows[0]).toEqual(["Full name", "Make", "Sold"]);
    expect(rows[1]!.slice(0, 2)).toEqual(["Audi A4", "Audi"]);
    expect(sheet.C2.z).toBe("dd/mm/yyyy");
  });

  it("PDF", async () => {
    const { result } = setup(() => useExportPDF(), { columns });
    await result.exportPDF();

    expect(mocks.autoTable.mock.calls[0]![1].body).toEqual([
      ["Full name", "Audi A4"],
      ["Make", "Audi"],
      ["Sold", "2024-01-10T00:00:00Z"],
    ]);
  });

  it("print", async () => {
    const { result } = setup(() => usePrint(), { columns });
    await result.printTable();

    const [{ printable, properties }] = mocks.print.mock.calls[0]!;
    expect(properties.map((p: { field: string }) => p.field)).toEqual(["full", "make", "sold"]);
    expect(printable[0]).toEqual({ full: "Audi A4", make: "Audi", sold: "2024-01-10T00:00:00Z" });
  });
});
