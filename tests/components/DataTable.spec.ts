import { describe, expect, it } from "vitest";
import { h } from "vue";
import type { DataItem, Header } from "@/types";
import { bodyRows, columnTitles, firstColumn, mountDataTable, waitUntil } from "../helpers";

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
  { key: "year", title: "Year", advancedFilter: { component: "comparison" } },
  { key: "vin", title: "VIN", hidden: true },
];

const data: DataItem[] = [
  { make: "Audi", model: "A4", year: 2018, vin: "V1" },
  { make: "BMW", model: "X5", year: 2020, vin: "V2" },
  { make: "Fiat", model: "Panda", year: 2015, vin: "V3" },
];

const noSelect = { showSelect: false };

describe("DataTable (client mode)", () => {
  it("renders visible columns and every row", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });

    expect(columnTitles(w)).toEqual(["Make", "Model", "Year"]);
    expect(bodyRows(w)).toEqual([
      ["Audi", "A4", "2018"],
      ["BMW", "X5", "2020"],
      ["Fiat", "Panda", "2015"],
    ]);
  });

  it("renders custom cells", async () => {
    const custom: Header[] = [
      { key: "make", title: "Make", cell: ({ value }) => h("b", { class: "brand" }, String(value).toUpperCase()) },
    ];
    const w = await mountDataTable({ headers: custom, data, options: noSelect });

    expect(w.findAll(".brand").map((b) => b.text())).toEqual(["AUDI", "BMW", "FIAT"]);
  });

  it("renders computed values from value()", async () => {
    const computed: Header[] = [{ key: "full", title: "Full", value: (item) => `${item.make} ${item.model}` }];
    const w = await mountDataTable({ headers: computed, data, options: noSelect });

    expect(firstColumn(w)).toEqual(["Audi A4", "BMW X5", "Fiat Panda"]);
  });

  it("resolves dot-path keys", async () => {
    const w = await mountDataTable({
      headers: [{ key: "address.city", title: "City" }],
      data: [{ address: { city: "Athens" } }],
      options: noSelect,
    });

    expect(firstColumn(w)).toEqual(["Athens"]);
  });

  it("shows a dash for empty strings but keeps 0", async () => {
    const w = await mountDataTable({ headers, data: [{ make: "", model: "A4", year: 0 }], options: noSelect });

    expect(bodyRows(w)).toEqual([["-", "A4", "0"]]);
  });

  // BUG: the README says null and undefined render as "-", but they render as an empty cell.
  // The cell template checks `String(value).length`, and String(null) is "null".
  // Remove `.fails` once Table.vue / TableVirtual.vue / TableServer.vue are fixed.
  it.fails("shows a dash for null and undefined", async () => {
    const w = await mountDataTable({ headers, data: [{ make: "Audi", model: null }], options: noSelect });

    expect(bodyRows(w)).toEqual([["Audi", "-", "-"]]);
  });

  it("filters rows through the exposed updateAdvancedFilter method", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });

    w.vm.updateAdvancedFilter("year", 2016, ">");

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW"]));
  });

  it("follows changes to the data prop", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });

    await w.setProps({ data: [...data, { make: "Seat", model: "Ibiza", year: 2019 }] });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat", "Seat"]));
  });

  it("shows the skeleton loader while loading", async () => {
    const w = await mountDataTable({ headers, data: [], loading: true, options: noSelect });

    await waitUntil(() => expect(w.find(".v-skeleton-loader").exists()).toBe(true));
  });
});
