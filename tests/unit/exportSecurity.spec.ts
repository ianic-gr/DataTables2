import type { Header } from "@/types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ref, shallowRef } from "vue";
import { useExportCsv } from "@/composables/useExportCsv";
import { usePrint } from "@/composables/usePrint";
import { makeTableProps, withSetup } from "../helpers";

// Runs the real print-js and export-to-csv, which the other export specs mock

function setup<T>(composable: () => T, headers: Header[], rows: Record<string, unknown>[]) {
  return withSetup(composable, {
    tableProps: makeTableProps({ id: "cars", headers }),
    provide: { tableRef: shallowRef({ getItemsForPrint: async () => rows }), downloadModal: ref(false) },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.querySelector("#printJS")?.remove();
});

describe("print with hostile row data", () => {
  it("never creates elements from cell values or titles", async () => {
    const html: string[] = [];
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML")!;
    vi.spyOn(Element.prototype, "innerHTML", "set").mockImplementation(function (this: Element, value: string) {
      html.push(value);
      descriptor.set!.call(this, value);
    });

    const payload = "<img src=x onerror=alert(1)>";
    const { result } = setup(() => usePrint(), [{ key: "make", title: payload }], [{ make: payload }]);
    await result.printTable();

    const table = html.find((value) => value.includes("<table"))!;
    const parsed = new DOMParser().parseFromString(table, "text/html");
    expect(parsed.querySelector("img")).toBeNull();
    expect(parsed.querySelector("th")!.textContent).toBe(payload);
    expect(parsed.querySelector("td")!.textContent).toBe(payload);
  });
});

describe("csv with hostile row data", () => {
  it("neutralises formulas and leaves numbers and plain text alone", async () => {
    let blob: Blob | undefined;
    vi.stubGlobal("URL", Object.assign(URL, {
      createObjectURL: (value: Blob) => {
        blob = value;
        return "#";
      },
    }));

    const values = ["=1+1", "+30 210", "-cmd", "@SUM(A1)", "plain", -5];
    const { result } = setup(() => useExportCsv(), [{ key: "v", title: "=Title" }], values.map((v) => ({ v })));
    await result.exportCsv();

    const text = await blob!.text();
    const lines = text.replace("\uFEFF", "").trim().split("\r\n").map((line) => line.replace(/^"|"$/g, ""));
    expect(lines).toEqual(["'=Title", "'=1+1", "'+30 210", "'-cmd", "'@SUM(A1)", "plain", "-5"]);
  });
});
