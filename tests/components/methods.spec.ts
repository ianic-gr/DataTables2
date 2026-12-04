import type { ApiGetParams, DataItem, HardFilter, Header } from "@/types";
import { describe, expect, it, vi } from "vitest";
import Blueprint from "@/components/datatables/Blueprint.vue";
import { columnTitles, firstColumn, mountDataTable, waitUntil } from "../helpers";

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

const makeApi = () => ({
  get: vi.fn(async (_params: ApiGetParams) => ({ data, total: 30 })),
});

describe("refreshTable()", () => {
  it("remounts the table and emits refresh-table", async () => {
    const w = await mountDataTable({ headers, data });
    const before = w.findComponent(Blueprint).vm;

    await w.vm.refreshTable();
    await waitUntil(() => w.findComponent(Blueprint).vm !== before && w.find("tbody").exists());

    expect(w.emitted("refreshTable")).toHaveLength(1);
  });

  it("applies userOptions.state after remounting", async () => {
    const w = await mountDataTable({ headers, data, options: { showSelect: false } });

    await w.vm.refreshTable({ state: { itemsPerPage: 1, page: 2 } });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW"]));
  });

  it("applies userOptions.columns after remounting", async () => {
    const w = await mountDataTable({ headers, data });

    await w.vm.refreshTable({ columns: { selected: ["year", "make"], sorted: ["year", "make", "model"] } });

    await waitUntil(() => expect(columnTitles(w)).toEqual(["Year", "Make"]), 1000);
  });

  it("keeps the current order when userOptions.columns only has selected", async () => {
    const w = await mountDataTable({ headers, data });

    await w.vm.refreshTable({ columns: { selected: ["year", "make"] } });

    await waitUntil(() => expect(columnTitles(w)).toEqual(["Make", "Year"]), 1000);
  });

  it("stops after 99 calls to prevent remount loops", async () => {
    const w = await mountDataTable({ headers, data });

    for (let i = 0; i < 105; i++) {
      await w.vm.refreshTable();
    }

    expect(w.emitted("refreshTable")).toHaveLength(99);
  });
});

describe("refetchData()", () => {
  it("calls the api again with the current page, sort and search and emits refetch-data", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api, options: { itemsPerPage: 5 } });
    await waitUntil(() => api.get.mock.calls.length > 0);
    const calls = api.get.mock.calls.length;

    await w.vm.refetchData();

    await waitUntil(() => expect(api.get.mock.calls.length).toBe(calls + 1));
    expect(api.get.mock.calls.at(-1)![0]).toMatchObject({ page: 1, itemsPerPage: 5, sortBy: [] });
    expect(w.emitted("refetchData")).toHaveLength(1);
  });

  const forcedState = { page: 2, itemsPerPage: 25, sortBy: [{ key: "year", order: "desc" as const }], search: "bmw" };

  it("calls the api with the given userOptions.state", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);
    const calls = api.get.mock.calls.length;

    await w.vm.refetchData({ state: forcedState });

    await waitUntil(() => expect(api.get.mock.calls[calls]?.[0]).toMatchObject(forcedState));
  });

  it("calls the api once with the forced state and keeps it", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);
    const calls = api.get.mock.calls.length;

    await w.vm.refetchData({ state: forcedState });
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(api.get.mock.calls.length).toBe(calls + 1);
    expect(api.get.mock.calls.at(-1)![0]).toMatchObject(forcedState);
  });

  it("shows the forced search in the table state", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);

    await w.vm.refetchData({ state: forcedState });

    await waitUntil(() => {
      const saved = JSON.parse(localStorage.getItem("datatables-state")!)[0];
      expect(saved.search.query).toBe("bmw");
      expect(saved.options.state).toMatchObject({ page: 2, itemsPerPage: 25 });
    });
  });

  it("does not force an earlier state again on a plain refetch", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);
    await w.vm.refetchData({ state: { page: 2 } });
    await waitUntil(() => expect(api.get.mock.calls.at(-1)![0]).toMatchObject({ page: 2 }));

    await w.find(".v-data-table-footer__pagination button[aria-label='Next page']").trigger("click");
    await waitUntil(() => expect(api.get.mock.calls.at(-1)![0]).toMatchObject({ page: 3 }));
    const calls = api.get.mock.calls.length;
    await w.vm.refetchData();

    await waitUntil(() => expect(api.get.mock.calls.length).toBe(calls + 1));
    expect(api.get.mock.calls.at(-1)![0]).toMatchObject({ page: 3 });
  });

  it("applies userOptions.columns without remounting", async () => {
    const api = makeApi();
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => api.get.mock.calls.length > 0);

    await w.vm.refetchData({ columns: { selected: ["model", "year"], sorted: ["year", "model"] } });

    await waitUntil(() => expect(columnTitles(w)).toEqual(["Year", "Model"]));
  });

  it("does nothing on client tables", async () => {
    const w = await mountDataTable({ headers, data });

    await w.vm.refetchData();

    expect(w.emitted("refetchData")).toBeUndefined();
  });
});

describe("updateAdvancedFilter()", () => {
  it("uses = as the default comparison", async () => {
    const w = await mountDataTable({ headers, data, options: { showSelect: false } });

    w.vm.updateAdvancedFilter("year", 2020);

    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW"]));
  });

  it("supports the other comparisons", async () => {
    const w = await mountDataTable({ headers, data, options: { showSelect: false } });

    w.vm.updateAdvancedFilter("year", 2018, ">=");

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW"]));
  });

  it("emits advancedFilters:update through the table", async () => {
    const w = await mountDataTable({ headers, data });

    w.vm.updateAdvancedFilter("make", "fiat");

    await waitUntil(() =>
      expect(w.findComponent(Blueprint).emitted("advancedFilters:update")?.at(-1)).toEqual([
        { make: { value: "fiat", comparison: "=" } },
      ]),
    );
  });
});

describe("hooks", () => {
  const hardFilters: HardFilter[] = [
    { text: "Audi", value: "audi", args: { make: { value: "audi" } } },
    { text: "New", value: "new", args: { year: { value: ["2020"] } } },
  ];

  it("hardFilters:activate selects a chip and hardFilters:deactivate removes it", async () => {
    const w = await mountDataTable({ headers, data, hardFilters, options: { showSelect: false } });
    await waitUntil(() => w.find(".v-chip").exists());

    w.vm.triggerHook("hardFilters:activate", "audi");
    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi"]));
    expect(w.find(".v-chip.text-primary").text()).toBe("Audi");

    w.vm.triggerHook("hardFilters:deactivate", "audi");
    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    expect(w.find(".v-chip.text-primary").exists()).toBe(false);
  });

  it("ignores unknown hooks", async () => {
    const w = await mountDataTable({ headers, data });

    expect(() => w.vm.triggerHook("nope", 1)).not.toThrow();
  });
});
