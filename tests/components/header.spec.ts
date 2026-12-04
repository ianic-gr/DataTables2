import type { ApiGetParams, DataItem, HardFilter, Header } from "@/types";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import Blueprint from "@/components/datatables/Blueprint.vue";
import { $, byText, click, firstColumn, mountDataTable, waitUntil } from "../helpers";

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
  { key: "year", title: "Year" },
];

const data: DataItem[] = [
  { id: 1, make: "Audi", model: "A4", year: 2018 },
  { id: 2, make: "BMW", model: "X5", year: 2020 },
  { id: 3, make: "Fiat", model: "Panda", year: 2015 },
];

const noSelect = { showSelect: false };

/** The chip group marks selected chips with `text-<color>` (primary by default). */
const SELECTED = ".v-chip.text-primary";

async function typeInto(input: HTMLInputElement | null, value: string) {
  if (!input) {
    throw new Error("input not found");
  }
  input.value = value;
  input.dispatchEvent(new Event("input"));
  await flushPromises();
}

describe("global search", () => {
  it("filters rows after the debounce", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });

    await click(byText("Search"));
    await waitUntil(() => !!$(".v-menu input"));
    await typeInto($(".v-menu input") as HTMLInputElement, "bmw");

    // Debounced by 1s
    expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]);
    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW"]), 3000);
  });

  it("searches every column", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });

    await click(byText("Search"));
    await waitUntil(() => !!$(".v-menu input"));
    await typeInto($(".v-menu input") as HTMLInputElement, "2015");

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]), 3000);
  });

  it("sends the search to the api in server mode", async () => {
    const get = vi.fn(async (_params: ApiGetParams) => ({ data, total: 3 }));
    await mountDataTable({ headers, api: { get } });

    await click(byText("Search"));
    await waitUntil(() => !!$(".v-menu input"));
    await typeInto($(".v-menu input") as HTMLInputElement, "audi");

    await waitUntil(() => expect(get.mock.calls.at(-1)![0]).toMatchObject({ search: "audi" }), 3000);
  });
});

describe("hard filters", () => {
  const hardFilters: HardFilter[] = [
    { text: "Audi", value: "audi", args: { make: { value: "audi" } } },
    { text: "BMW or Fiat", value: "bmw-fiat", args: { make: { value: ["bmw", "fiat"] } } },
    { text: "No args", value: "noop", query: { foo: 1 } },
  ];

  it("uses the table color for selected chips", async () => {
    const w = await mountDataTable({ headers, data, hardFilters: [{ text: "A", value: "a", active: true }], options: { color: "error" } });

    await waitUntil(() => expect(w.find(".v-chip.text-error").exists()).toBe(true));
  });

  const chip = (text: string) => byText(text, ".v-chip");

  it("renders a chip per hard filter", async () => {
    const w = await mountDataTable({ headers, data, hardFilters });

    await waitUntil(() => expect(w.findAll(".v-chip").map((c) => c.text())).toEqual(["Audi", "BMW or Fiat", "No args"]));
  });

  it("hides the chip bar when there are no hard filters", async () => {
    await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-options"));

    expect($("#header-hardFilters")).toBeNull();
  });

  it("filters rows when a chip is clicked and restores them when clicked again", async () => {
    const w = await mountDataTable({ headers, data, hardFilters, options: noSelect });

    await waitUntil(() => !!chip("BMW or Fiat"));
    await click(chip("BMW or Fiat"));
    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW", "Fiat"]));

    await click(chip("BMW or Fiat"));
    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
  });

  it("combines several active chips", async () => {
    const w = await mountDataTable({ headers, data, hardFilters, options: noSelect });

    await waitUntil(() => !!chip("Audi"));
    await click(chip("Audi"));
    await click(chip("No args"));

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi"]));
    expect(w.findAll(SELECTED).map((c) => c.text())).toEqual(["Audi", "No args"]);
  });

  it("selects chips marked active on first load", async () => {
    const w = await mountDataTable({
      headers,
      data,
      hardFilters: [hardFilters[0]!, { ...hardFilters[1]!, active: true }],
      options: noSelect,
    });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW", "Fiat"]));
  });

  it("uses the array index as the id when value is left out", async () => {
    const w = await mountDataTable({
      headers,
      data,
      hardFilters: [{ text: "First", args: {} }, { text: "Fiat", args: { make: { value: "fiat" } } }],
      options: noSelect,
    });

    w.vm.triggerHook("hardFilters:activate", 1);

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]));
  });

  it("emits hardFilters:update with the selected ids and filters", async () => {
    const w = await mountDataTable({ headers, data, hardFilters });

    await waitUntil(() => !!chip("Audi"));
    await click(chip("Audi"));

    await waitUntil(() =>
      expect(w.findComponent(Blueprint).emitted("hardFilters:update")?.at(-1)).toEqual([
        { keys: ["audi"], filters: { audi: expect.objectContaining({ text: "Audi" }) } },
      ]),
    );
  });

  it("passes chip props through to VChip", async () => {
    const w = await mountDataTable({ headers, data, hardFilters: [{ text: "Red", value: "r", class: "my-chip", prependIcon: "mdi-car" }] });

    await waitUntil(() => expect(w.find(".v-chip.my-chip .mdi-car").exists()).toBe(true));
  });
});
