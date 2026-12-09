import type { Header } from "@/types";
import { describe, expect, it, vi } from "vitest";
import { ref, shallowRef } from "vue";
import { useExportCsv } from "@/composables/useExportCsv";
import { makeTableProps, withSetup } from "../helpers";

const { generateCsv, download } = vi.hoisted(() => {
  const generator = vi.fn(() => "csv-output");
  const downloader = vi.fn();
  return {
    generateCsv: vi.fn(() => generator),
    download: vi.fn(() => downloader),
  };
});

vi.mock("export-to-csv", () => ({
  mkConfig: (config: object) => config,
  generateCsv,
  download,
}));

describe("useExportCsv", () => {
  it("exports printable columns of the table rows", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 9));

    const headers: Header[] = [
      { key: "make", title: "Make" },
      { key: "owner.name", title: "Owner" },
      { key: "tags" },
      { key: "meta", title: "Meta" },
      { key: "full", title: "Full", value: (item) => `${item.make} ${item.model}` },
      { key: "secret", title: "Secret", printable: false },
    ];
    const items = [
      { make: "Audi", model: "A4", owner: { name: "Anna" }, tags: ["a", "b"], meta: { x: 1 }, secret: "s" },
      { make: "BMW", model: "X5", owner: null, tags: null, meta: null, secret: "s" },
    ];
    const downloadModal = ref(false);
    const tableRef = shallowRef({ getItemsForPrint: vi.fn(async () => items) });

    const { result } = withSetup(() => useExportCsv(), {
      tableProps: makeTableProps({ id: "cars", headers }),
      provide: { tableRef, downloadModal },
    });

    await result.exportCsv();
    vi.useRealTimers();

    const config = (generateCsv.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(config.filename).toBe("cars_2025-06-09");
    expect(config.columnHeaders).toEqual([
      { key: "make", displayLabel: "Make" },
      { key: "owner.name", displayLabel: "Owner" },
      { key: "tags", displayLabel: "tags" },
      { key: "meta", displayLabel: "Meta" },
      { key: "full", displayLabel: "Full" },
    ]);

    const rows = (generateCsv.mock.results[0]!.value as ReturnType<typeof vi.fn>).mock.calls[0]![0];
    expect(rows).toEqual([
      { "make": "Audi", "owner.name": "Anna", "tags": "a, b", "meta": '{"x":1}', "full": "Audi A4" },
      { "make": "BMW", "owner.name": "", "tags": "", "meta": "", "full": "BMW X5" },
    ]);

    expect((download.mock.results[0]!.value as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith("csv-output");
    expect(downloadModal.value).toBe(false);
  });

  it("exports only the columns the user enabled, in their order", async () => {
    generateCsv.mockClear();
    const headers: Header[] = [
      { key: "make", title: "Make" },
      { key: "model", title: "Model" },
      { key: "year", title: "Year" },
    ];
    const tableRef = shallowRef({ getItemsForPrint: vi.fn(async () => [{ make: "Audi", model: "A4", year: 2020 }]) });

    const { result, store } = withSetup(() => useExportCsv(), {
      tableProps: makeTableProps({ id: "cars", headers }),
      provide: { tableRef, downloadModal: ref(false) },
    });
    store.setData({ table_id: "cars", name: "options", value: { columns: { selected: ["make", "year"], sorted: ["year", "model", "make"] } } });

    await result.exportCsv();

    const config = (generateCsv.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(config.columnHeaders).toEqual([
      { key: "year", displayLabel: "Year" },
      { key: "make", displayLabel: "Make" },
    ]);
    const rows = (generateCsv.mock.results[0]!.value as ReturnType<typeof vi.fn>).mock.calls[0]![0];
    expect(rows).toEqual([{ year: 2020, make: "Audi" }]);
  });
});
