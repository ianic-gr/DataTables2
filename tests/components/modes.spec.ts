import type { ApiGetParams, DataItem, Header, TableApi } from "@/types";
import { describe, expect, it, vi } from "vitest";
import TableServer from "@/components/datatables/TableServer.vue";
import { $, byText, click, firstColumn, mountDataTable, waitUntil } from "../helpers";

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
  { key: "year", title: "Year", advancedFilter: { component: "comparison" } },
];

const data: DataItem[] = [
  { id: 1, make: "Audi", model: "A4", year: 2018 },
  { id: 2, make: "BMW", model: "X5", year: 2020 },
  { id: 3, make: "Fiat", model: "Panda", year: 2015 },
];

const footerStats = () =>
  [...document.querySelectorAll(".dt-footer__stat")].map((stat) =>
    [...stat.querySelectorAll("span")].map((span) => span.textContent!.trim()).join(" "),
  );

describe("virtual mode", () => {
  it("renders v-data-table-virtual with the rows", async () => {
    const w = await mountDataTable({ headers, data, virtual: true, options: { showSelect: false } });

    expect(w.find(".v-data-table").classes()).not.toContain("v-data-table-server");
    expect(w.findComponent({ name: "VDataTableVirtual" }).exists()).toBe(true);
    // The virtual scroller adds empty spacer rows above and below
    await waitUntil(() => expect(firstColumn(w).filter(Boolean)).toEqual(["Audi", "BMW", "Fiat"]));
  });

  it("shows only the total when nothing is filtered or selected", async () => {
    await mountDataTable({ headers, data, virtual: true });

    await waitUntil(() => expect(footerStats()).toEqual(["3 Total"]));
  });

  it("adds a filtered count when filters hide rows", async () => {
    const w = await mountDataTable({ headers, data, virtual: true, options: { showSelect: false } });

    w.vm.updateAdvancedFilter("make", "audi");

    await waitUntil(() => expect(footerStats()).toEqual(["1 Filtered", "3 Total"]));
  });

  it("adds a selected count when rows are selected", async () => {
    const w = await mountDataTable({ headers, data, virtual: true, modelValue: [1, 2] });

    await waitUntil(() => expect(footerStats()).toEqual(["2 Selected", "3 Total"]));
    expect(w.exists()).toBe(true);
  });
});

describe("server mode", () => {
  const response = (rows: DataItem[], total = rows.length) => ({ data: rows, total });

  function makeApi(impl?: (params: ApiGetParams) => unknown) {
    const get = vi.fn(async (params: ApiGetParams) => impl?.(params) ?? response(data, 42));
    return { get } satisfies TableApi;
  }

  const lastCall = (api: { get: ReturnType<typeof vi.fn> }) => api.get.mock.calls.at(-1)![0] as ApiGetParams;

  it("loads the first page from the api", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api, options: { showSelect: false } });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    expect(w.findComponent({ name: "VDataTableServer" }).exists()).toBe(true);
    expect(lastCall(api)).toMatchObject({ page: 1, itemsPerPage: 10, sortBy: [], advancedFilters: {}, hardFilters: {} });
    expect(lastCall(api).headers!.map((h) => h.key)).toEqual(["make", "model", "year"]);
    expect(w.text()).toContain("1-10 of 42");
  });

  it("reads rows and total from returnObjectAttributesMap paths", async () => {
    const get = vi.fn(async () => ({ result: { rows: data.slice(0, 1), meta: { count: 7 } } }));
    const w = await mountDataTable({
      headers,
      api: { get, returnObjectAttributesMap: { data: "result.rows", total: "result.meta.count" } },
      options: { showSelect: false },
    });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi"]));
    expect(w.text()).toContain("of 7");
  });

  it("reloads with the advanced filters after filterReturnValue", async () => {
    const api = makeApi();
    const withTransform: Header[] = [
      ...headers,
      { key: "color", title: "Color", advancedFilter: { filterReturnValue: ({ value }) => String(value).toUpperCase() } },
    ];
    const w = await mountDataTable({ headers: withTransform, api });
    await waitUntil(() => api.get.mock.calls.length > 0);

    w.vm.updateAdvancedFilter("color", "red");

    await waitUntil(() => expect(lastCall(api).advancedFilters).toEqual({ color: { value: "RED", comparison: "=" } }));
  });

  it("sends the active hard filters", async () => {
    const api = makeApi();
    const hardFilters = [
      { text: "Trashed", value: "trashed", active: true, query: { trashed: true } },
      { text: "Mine", value: "mine", query: { mine: true } },
    ];
    await mountDataTable({ headers, api, hardFilters });

    await waitUntil(() =>
      expect(lastCall(api).hardFilters).toEqual({ trashed: expect.objectContaining({ query: { trashed: true } }) }),
    );
  });

  it("reloads when sorting changes", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);

    await click(w.find("thead th.v-data-table__th--sortable").element);

    await waitUntil(() => expect(lastCall(api).sortBy).toEqual([{ key: "make", order: "asc" }]));
  });

  it("shows a Refresh button that refetches and emits refetch-data", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => !!$("#header-refreshTable"));
    const calls = api.get.mock.calls.length;

    await click($("#header-refreshTable"));

    await waitUntil(() => expect(api.get.mock.calls.length).toBe(calls + 1));
    expect(w.emitted("refetchData")).toHaveLength(1);
  });

  it("asks for all rows (itemsPerPage -1) when exporting", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);

    const items = await w.findComponent(TableServer).vm.getItemsForPrint();

    expect(lastCall(api)).toMatchObject({ page: 1, itemsPerPage: -1 });
    expect(items).toEqual(data);
  });

  it("does not show the Refresh button for client tables", async () => {
    await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-options"));

    expect($("#header-refreshTable")).toBeNull();
    expect(byText("Refresh")).toBeUndefined();
  });
});
