import type { DataItem, FilterQuery, HardFilterQuery, Header } from "@/types";
import { describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { useTableData } from "@/composables/useTableData";
import { makeTableProps, withSetup } from "../helpers";

const cars: DataItem[] = [
  { id: 1, make: "Audi", model: "A4", year: 2018, price: 30_000, sold: "2024-01-10T10:00:00", owner: { name: "Anna" } },
  { id: 2, make: "BMW", model: "X5", year: 2020, price: 55_000, sold: "2024-02-15T12:00:00", owner: { name: "Bob" } },
  { id: 3, make: "Audi", model: "Q7", year: 2022, price: 70_000, sold: "2024-03-20T08:00:00", owner: { name: "Carl" } },
  { id: 4, make: "Fiat", model: "Panda", year: 2015, price: 9000, sold: "2024-03-21T23:30:00", owner: { name: "Dora" } },
];

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
  { key: "year", title: "Year", advancedFilter: { component: "comparison" } },
  { key: "price", title: "Price", advancedFilter: { component: "comparison" } },
  { key: "sold", title: "Sold", advancedFilter: { component: "datepicker" } },
  { key: "owner", title: "Owner", advancedFilter: { key: "owner.name" } },
];

function setup({ advanced = {}, hard = {}, data = cars, headerList = headers }: {
  advanced?: FilterQuery;
  hard?: HardFilterQuery;
  data?: DataItem[];
  headerList?: Header[];
} = {}) {
  const tableProps = makeTableProps({ data, headers: headerList });
  const ctx = withSetup(() => useTableData(), { tableProps });
  ctx.store.setData({ table_id: tableProps.id, name: "advancedFilters", value: { query: advanced } });
  ctx.store.setData({ table_id: tableProps.id, name: "hardFilters", value: { query: hard } });
  return ctx;
}

const ids = (items: DataItem[]) => items.map((i) => i.id);

describe("useTableData", () => {
  it("returns all rows when no filter is active", () => {
    const { result } = setup();
    expect(ids(result.filteredData.value)).toEqual([1, 2, 3, 4]);
  });

  it("returns an empty list when there is no data", () => {
    const { result } = setup({ data: [] });
    expect(result.filteredData.value).toEqual([]);
  });

  it("matches text filters case-insensitively by substring", () => {
    const { result } = setup({ advanced: { make: { value: "aud" } } });
    expect(ids(result.filteredData.value)).toEqual([1, 3]);
  });

  it("matches array filter values exactly (case-insensitive)", () => {
    const { result } = setup({ advanced: { make: { value: ["bmw", "FIAT"] } } });
    expect(ids(result.filteredData.value)).toEqual([2, 4]);
  });

  it("ignores empty filter values and keys without a column", () => {
    const { result } = setup({ advanced: { make: { value: "" }, unknown: { value: "x" } } });
    expect(ids(result.filteredData.value)).toEqual([1, 2, 3, 4]);
  });

  it.each([
    [">", 2018, [2, 3]],
    ["<", 2018, [4]],
    [">=", 2018, [1, 2, 3]],
    ["<=", 2018, [1, 4]],
    ["=", 2020, [2]],
  ] as const)("compares numbers with %s", (comparison, value, expected) => {
    const { result } = setup({ advanced: { year: { value, comparison } } });
    expect(ids(result.filteredData.value)).toEqual(expected);
  });

  it("defaults the comparison to equality", () => {
    const { result } = setup({ advanced: { price: { value: "55000" } } });
    expect(ids(result.filteredData.value)).toEqual([2]);
  });

  it("filters dates by a whole-day range", () => {
    const { result } = setup({ advanced: { sold: { value: ["2024-02-15", "2024-03-21"] } } });
    expect(ids(result.filteredData.value)).toEqual([2, 3, 4]);
  });

  it("filters dates by a single day", () => {
    const { result } = setup({ advanced: { sold: { value: "2024-03-21" } } });
    expect(ids(result.filteredData.value)).toEqual([4]);
  });

  it("filters on a nested path given by advancedFilter.key", () => {
    const { result } = setup({ advanced: { "owner.name": { value: "bo" } } });
    expect(ids(result.filteredData.value)).toEqual([2]);
  });

  it("combines several filters with AND", () => {
    const { result } = setup({ advanced: { make: { value: "audi" }, year: { value: 2020, comparison: ">" } } });
    expect(ids(result.filteredData.value)).toEqual([3]);
  });

  it("transforms the row value with filterReturnValue before matching", () => {
    const headerList: Header[] = [
      { key: "make", advancedFilter: { filterReturnValue: ({ value }) => `brand-${value}` } },
    ];
    const { result } = setup({ headerList, advanced: { make: { value: "brand-bmw" } } });
    expect(ids(result.filteredData.value)).toEqual([2]);
  });

  it("uses customFilterFn instead of the built-in matching", () => {
    const customFilterFn = vi.fn(({ value, filterValue }) => value.length === filterValue);
    const headerList: Header[] = [{ key: "model", advancedFilter: { customFilterFn } }];
    const { result } = setup({ headerList, advanced: { model: { value: 2, comparison: ">" } } });

    expect(ids(result.filteredData.value)).toEqual([1, 2, 3]);
    expect(customFilterFn).toHaveBeenCalledWith(
      expect.objectContaining({ value: "A4", filterValue: 2, filterComparison: ">", item: cars[0] }),
    );
  });

  it("applies the args of active hard filters", () => {
    const { result } = setup({
      hard: {
        cheap: { text: "Cheap", args: { price: { value: 40_000, comparison: "<" } } },
        off: null,
      },
    });
    expect(ids(result.filteredData.value)).toEqual([1, 4]);
  });

  it("lets a hard filter override an advanced filter on the same key", () => {
    const { result } = setup({
      advanced: { make: { value: "audi" } },
      hard: { bmw: { args: { make: { value: "bmw" } } } },
    });
    expect(ids(result.filteredData.value)).toEqual([2]);
  });

  it("reacts to filter changes", async () => {
    const { result, store, tableProps } = setup();
    store.setData({ table_id: tableProps.id, name: "advancedFilters", value: { query: { make: { value: "fiat" } } } });
    await nextTick();
    expect(ids(result.filteredData.value)).toEqual([4]);
  });

  it("follows changes to the data prop", async () => {
    const { result, tableProps } = setup();
    tableProps.data = [cars[0]!];
    await nextTick();
    expect(ids(result.filteredData.value)).toEqual([1]);
  });
});
