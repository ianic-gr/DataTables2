import type { DataItem, Header } from "@/types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { $, byText, click, columnTitles, mountDataTable, openMoreMenu, waitUntil } from "../helpers";

const mocks = vi.hoisted(() => ({
  csvRows: vi.fn(),
  download: vi.fn(),
  print: vi.fn(),
}));

vi.mock("export-to-csv", () => ({
  mkConfig: (config: object) => config,
  generateCsv: () => (rows: unknown[]) => {
    mocks.csvRows(rows);
    return "csv";
  },
  download: () => mocks.download,
}));
vi.mock("print-js", () => ({ default: mocks.print }));

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
  { key: "actions", title: "Actions", printable: false },
];

const data: DataItem[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  make: i % 2 ? "BMW" : "Audi",
  model: `M${i + 1}`,
}));

afterEach(() => {
  vi.clearAllMocks();
});

async function exportCsvFromMenu() {
  await waitUntil(() => !!$("#header-download"));
  await click($("#header-download"));
  await waitUntil(() => !!byText("Export CSV", ".v-list-item"));
  await click(byText("Export CSV", ".v-list-item"));
  await waitUntil(() => expect(mocks.download).toHaveBeenCalled());
  return mocks.csvRows.mock.calls[0]![0] as Record<string, unknown>[];
}

describe("export from the header", () => {
  it("exports every filtered row, not just the current page", async () => {
    const w = await mountDataTable({ headers, data, options: { itemsPerPage: 5 } });
    w.vm.updateAdvancedFilter("make", "audi");
    await waitUntil(() => w.findAll("tbody tr").length === 5);

    const rows = await exportCsvFromMenu();

    expect(rows).toHaveLength(15);
    expect(rows.every((r) => r.make === "Audi")).toBe(true);
    expect(Object.keys(rows[0]!)).toEqual(["make", "model"]);
  });

  it("asks the api for all rows with the current filters in server mode", async () => {
    const get = vi.fn(async ({ itemsPerPage }: { itemsPerPage?: number }) => ({
      data: itemsPerPage === -1 ? data : data.slice(0, 10),
      total: data.length,
    }));
    const w = await mountDataTable({ headers, api: { get } });
    await waitUntil(() => get.mock.calls.length > 0);
    w.vm.updateAdvancedFilter("make", "bmw");
    await waitUntil(() => get.mock.calls.some(([p]) => "make" in (p as { advancedFilters: object }).advancedFilters));

    const rows = await exportCsvFromMenu();

    expect(get).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, itemsPerPage: -1, advancedFilters: { make: { value: "bmw", comparison: "=" } } }),
    );
    expect(rows).toHaveLength(30);
  });

  it("prints from the More menu", async () => {
    await mountDataTable({ headers, data: data.slice(0, 2) });

    await openMoreMenu();
    await click(byText("Print", ".v-list-item"));

    await waitUntil(() => expect(mocks.print).toHaveBeenCalled());
    expect(mocks.print.mock.calls[0]![0].printable).toEqual([
      { make: "Audi", model: "M1" },
      { make: "BMW", model: "M2" },
    ]);
  });

  it("leaves out columns the user turned off", async () => {
    const w = await mountDataTable({ headers, data: data.slice(0, 2) });
    await w.vm.refetchData({ columns: { selected: ["model"] } });
    await waitUntil(() => expect(columnTitles(w)).toEqual(["Model"]));

    const rows = await exportCsvFromMenu();
    expect(rows).toEqual([{ model: "M1" }, { model: "M2" }]);

    await openMoreMenu();
    await click(byText("Print", ".v-list-item"));
    await waitUntil(() => expect(mocks.print).toHaveBeenCalled());
    expect(mocks.print.mock.calls[0]![0].printable).toEqual([{ model: "M1" }, { model: "M2" }]);
  });

  it("shows the preparing-download dialog while exporting", async () => {
    let finish!: () => void;
    const get = vi.fn(
      ({ itemsPerPage }: { itemsPerPage?: number }) =>
        new Promise((resolve) => {
          if (itemsPerPage === -1) {
            finish = () => resolve({ data, total: 30 });
          } else {
            resolve({ data: data.slice(0, 10), total: 30 });
          }
        }),
    );
    await mountDataTable({ headers, api: { get } });
    await waitUntil(() => !!$("#header-download"));
    await click($("#header-download"));
    await waitUntil(() => !!byText("Export CSV", ".v-list-item"));

    await click(byText("Export CSV", ".v-list-item"));

    await waitUntil(() => expect(document.body.textContent).toContain("Preparing file for download..."));
    finish();
    await waitUntil(() => expect(mocks.download).toHaveBeenCalled());
  });
});
