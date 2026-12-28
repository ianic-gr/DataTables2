import type { DataItem, Header } from "@/types";
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, markRaw } from "vue";
import { createVuetify } from "vuetify";
import Comparison from "@/components/datatables/header/AdvancedFilters/fields/components/Comparison.vue";
import Datepicker from "@/components/datatables/header/AdvancedFilters/fields/components/Datepicker.vue";
import { useDatatablesStore } from "@/stores/DatatablesStore";
import { $, $$, byText, click, columnTitles, firstColumn, mountDataTable, openMoreMenu, waitUntil } from "../helpers";

const data: DataItem[] = [
  { id: 1, make: "Audi", model: "A4", year: 2018, color: "red" },
  { id: 2, make: "BMW", model: "X5", year: 2020, color: "blue" },
  { id: 3, make: "Fiat", model: "Panda", year: 2015, color: "red" },
];

const noSelect = { showSelect: false };

/** The open dialog whose text contains `title`. */
const dialog = (title: string) =>
  $$(".v-overlay--active .v-overlay__content").find((node) => node.textContent?.includes(title));

async function typeInto(input: Element | null | undefined, value: string) {
  if (!input) {
    throw new Error("input not found");
  }
  (input as HTMLInputElement).value = value;
  input.dispatchEvent(new Event("input"));
  await flushPromises();
}

const advancedFilterButton = () => $('button[title="Advanced Filters"]');

async function openAdvancedFilters() {
  await waitUntil(() => !!advancedFilterButton());
  await click(advancedFilterButton());
  await waitUntil(() => !!dialog("Advanced Filters"));
  return dialog("Advanced Filters")!;
}

async function submit(container: HTMLElement, label = "Submit") {
  await click([...container.querySelectorAll("button")].find((b) => b.textContent?.trim() === label));
}

describe("advanced filters dialog", () => {
  const headers: Header[] = [
    { key: "make", title: "Make" },
    {
      key: "color",
      title: "Color",
      advancedFilter: {
        component: "select",
        options: { multiple: true, items: [{ title: "Red", value: "red" }, { title: "Blue", value: "blue" }] },
      },
    },
    { key: "year", title: "Year", advancedFilter: { component: "comparison" } },
    { key: "model", title: "Model", advancedFilter: false },
    { key: "vin", title: "VIN", hidden: true },
  ];

  it("shows a field for every visible column whose filter is not disabled", async () => {
    await mountDataTable({ headers, data });
    const content = await openAdvancedFilters();

    const fields = [...content.querySelectorAll(".advanced-filter")].map((f) => f.id);
    expect(fields).toEqual(["advanced-filter-make", "advanced-filter-color", "advanced-filter-year"]);
  });

  it("uses the built-in component for each type", async () => {
    await mountDataTable({ headers, data });
    const content = await openAdvancedFilters();

    await waitUntil(() => !!content.querySelector("#advanced-filter-year .v-number-input"));
    expect(content.querySelector("#advanced-filter-make .v-text-field")).not.toBeNull();
    expect(content.querySelector("#advanced-filter-color .v-autocomplete")).not.toBeNull();
    expect(content.querySelector("#advanced-filter-year .v-select")).not.toBeNull();
  });

  it("filters rows when a value is typed and submitted", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    const content = await openAdvancedFilters();

    await typeInto(content.querySelector("#advanced-filter-make input"), "fia");
    await submit(content);

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]));
    await waitUntil(() => expect(dialog("Advanced Filters")).toBeUndefined());
  });

  it("does not apply anything when cancelled", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    const content = await openAdvancedFilters();

    await typeInto(content.querySelector("#advanced-filter-make input"), "fia");
    await submit(content, "Cancel");

    await waitUntil(() => expect(dialog("Advanced Filters")).toBeUndefined());
    expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]);
  });

  it("shows active filters as chips with a count badge", async () => {
    const w = await mountDataTable({ headers, data });

    w.vm.updateAdvancedFilter("color", ["red", "blue"]);
    w.vm.updateAdvancedFilter("year", 2016, ">");

    await waitUntil(() => expect($(".v-badge__badge")?.textContent?.trim()).toBe("2"));
    const chips = $$(".v-chip").map((c) => c.textContent?.trim());
    expect(chips).toEqual(["Color: Red, Blue", "Year > 2016"]);
  });

  it("formats chips with valueFormatter", async () => {
    const formatted: Header[] = [
      { key: "make", title: "Make", advancedFilter: { valueFormatter: ({ value }) => `«${value}»` } },
    ];
    const w = await mountDataTable({ headers: formatted, data });

    w.vm.updateAdvancedFilter("make", "audi");

    await waitUntil(() => expect(byText("Make: «audi»", ".v-chip")).toBeDefined());
  });

  it("shows only the first and last date of a datepicker range in the chip", async () => {
    const dated: Header[] = [{ key: "sold", title: "Sold", advancedFilter: { component: "datepicker" } }];
    const w = await mountDataTable({ headers: dated, data });

    w.vm.updateAdvancedFilter("sold", ["2024-01-01", "2024-01-02", "2024-01-03"]);

    await waitUntil(() => expect(byText("Sold: 2024-01-01, 2024-01-03", ".v-chip")).toBeDefined());
  });

  it("removes a filter when its chip is closed", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    w.vm.updateAdvancedFilter("make", "audi");
    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi"]));

    await click($(".v-chip .v-chip__close"));

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    expect($(".v-badge__badge")).toBeNull();
  });

  it("calls options.advancedFilters.onMounted when the fields mount", async () => {
    const onMounted = vi.fn();
    await mountDataTable({ headers, data, options: { advancedFilters: { onMounted } } });
    expect(onMounted).not.toHaveBeenCalled();

    await openAdvancedFilters();

    await waitUntil(() => expect(onMounted).toHaveBeenCalledOnce());
  });

  it("filters on advancedFilter.key instead of the column key", async () => {
    const nested: Header[] = [{ key: "owner", title: "Owner", value: (i) => i.owner.name, advancedFilter: { key: "owner.name" } }];
    const w = await mountDataTable({
      headers: nested,
      data: [{ owner: { name: "Anna" } }, { owner: { name: "Bob" } }],
      options: noSelect,
    });
    const content = await openAdvancedFilters();

    expect(content.querySelector("#advanced-filter-owner")).not.toBeNull();
    await typeInto(content.querySelector("#advanced-filter-owner input"), "bo");
    await submit(content);

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Bob"]));
  });

  it("renders a custom filter component with its options and v-model", async () => {
    const CustomFilter = markRaw(
      defineComponent({
        props: { modelValue: { type: null, default: null }, label: String, placeholder: String },
        emits: ["update:modelValue"],
        setup(props, { emit }) {
          return () =>
            h("input", {
              "class": "custom-filter",
              "placeholder": props.placeholder,
              "data-label": props.label,
              "onInput": (e: Event) => emit("update:modelValue", (e.target as HTMLInputElement).value),
            });
        },
      }),
    );
    const custom: Header[] = [
      { key: "make", title: "Make", advancedFilter: { component: CustomFilter, options: { placeholder: "Pick a make" } } },
    ];
    const w = await mountDataTable({ headers: custom, data, options: noSelect });
    const content = await openAdvancedFilters();

    const input = content.querySelector<HTMLInputElement>("input.custom-filter")!;
    expect(input.placeholder).toBe("Pick a make");
    expect(input.dataset.label).toBe("Make");

    await typeInto(input, "bmw");
    await submit(content);

    await waitUntil(() => expect(firstColumn(w)).toEqual(["BMW"]));
  });

  it("hides the chips on narrow tables", async () => {
    const { resizeTo } = await import("../helpers");
    const w = await mountDataTable({ headers, data });
    w.vm.updateAdvancedFilter("make", "audi");
    await waitUntil(() => !!byText("Make: audi", ".v-chip"));

    await resizeTo(w.find(".v-table").element, 600);

    await waitUntil(() => expect(byText("Make: audi", ".v-chip")).toBeUndefined());
    expect($(".v-badge__badge")?.textContent?.trim()).toBe("1");
  });
});

describe("filter field components", () => {
  const vuetify = createVuetify();

  it("Datepicker converts stored strings to dates using returnFormat", async () => {
    const w = mount(Datepicker, {
      props: { modelValue: "15/03/2024", returnFormat: "DD/MM/YYYY" },
      global: { plugins: [vuetify] },
    });
    const input = w.findComponent({ name: "VDateInput" });

    const value = input.props("modelValue") as Date;
    expect([value.getFullYear(), value.getMonth(), value.getDate()]).toEqual([2024, 2, 15]);

    input.vm.$emit("update:modelValue", new Date(2024, 0, 5));
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["05/01/2024"]);
  });

  it("Datepicker handles ranges and the default DD-MM-YYYY format", async () => {
    const w = mount(Datepicker, { props: { modelValue: ["01-02-2024", "bad", "03-02-2024"] }, global: { plugins: [vuetify] } });
    const input = w.findComponent({ name: "VDateInput" });

    expect((input.props("modelValue") as Date[]).map((d) => d.getDate())).toEqual([1, 3]);

    input.vm.$emit("update:modelValue", [new Date(2024, 4, 1), new Date(2024, 4, 2)]);
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([["01-05-2024", "02-05-2024"]]);

    input.vm.$emit("update:modelValue", null);
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([undefined]);
  });

  it("Comparison binds the number and the operator", async () => {
    const w = mount(Comparison, { props: { modelValue: 5, comparison: ">" }, global: { plugins: [vuetify] } });
    const select = w.findComponent({ name: "VSelect" });

    expect(w.findComponent({ name: "VNumberInput" }).props("modelValue")).toBe(5);
    expect(select.props("items")).toEqual([">", "<", ">=", "<=", "="]);
    expect(select.props("modelValue")).toBe(">");

    select.vm.$emit("update:modelValue", "<=");
    expect(w.emitted("update:comparison")!.at(-1)).toEqual(["<="]);
  });
});

describe("columns dialog", () => {
  const headers: Header[] = [
    { key: "make", title: "Make" },
    { key: "model", title: "Model" },
    { key: "vin", title: "VIN", hidden: true },
  ];

  async function openColumns() {
    await waitUntil(() => !!$("#header-columns"));
    await click($("#header-columns"));
    await waitUntil(() => !!dialog("Select Columns"));
    return dialog("Select Columns")!;
  }

  const checkbox = (content: HTMLElement, key: string) =>
    content.querySelector<HTMLInputElement>(`input[type="checkbox"][value="${CSS.escape(key)}"]`);

  it("lists every column with hidden ones unchecked", async () => {
    await mountDataTable({ headers, data });
    const content = await openColumns();

    const items = [...content.querySelectorAll(".v-list-item")].map((i) => i.getAttribute("header-keys"));
    expect(items).toEqual(["make", "model", "vin"]);
    expect(checkbox(content, "make")!.checked).toBe(true);
    expect(checkbox(content, "vin")!.checked).toBe(false);
  });

  it("shows a hidden column and hides another on submit", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    const content = await openColumns();

    await click(checkbox(content, "vin"));
    await click(checkbox(content, "model"));
    await submit(content);

    await waitUntil(() => expect(columnTitles(w)).toEqual(["Make", "VIN"]));
  });

  it("selects and deselects every column at once", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    const content = await openColumns();
    const selectAll = content.querySelector<HTMLInputElement>(".columns-select-all input")!;
    const checked = () => headers.map(({ key }) => checkbox(content, key!)!.checked);

    expect(selectAll.indeterminate).toBe(true);

    await click(selectAll);
    expect(checked()).toEqual([true, true, true]);
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(false);

    await click(selectAll);
    expect(checked()).toEqual([false, false, false]);
    expect(selectAll.checked).toBe(false);

    await click(checkbox(content, "vin"));
    expect(selectAll.indeterminate).toBe(true);
    await submit(content);

    await waitUntil(() => expect(columnTitles(w)).toEqual(["VIN"]));
  });

  it("keeps the columns when cancelled", async () => {
    const w = await mountDataTable({ headers, data, options: noSelect });
    const content = await openColumns();

    await click(checkbox(content, "model"));
    await submit(content, "Cancel");

    await waitUntil(() => expect(dialog("Select Columns")).toBeUndefined());
    expect(columnTitles(w)).toEqual(["Make", "Model"]);
  });

  it("hides the filter field of a column that was hidden", async () => {
    await mountDataTable({ headers, data });
    const content = await openColumns();
    await click(checkbox(content, "make"));
    await submit(content);
    await waitUntil(() => expect(dialog("Select Columns")).toBeUndefined());

    const filters = await openAdvancedFilters();

    expect([...filters.querySelectorAll(".advanced-filter")].map((f) => f.id)).toEqual(["advanced-filter-model"]);
  });
});

describe("clear table data dialog", () => {
  const headers: Header[] = [
    { key: "make", title: "Make" },
    { key: "model", title: "Model" },
  ];
  const hardFilters = [{ text: "Audi", value: "audi", args: { make: { value: "audi" } } }];

  async function openClearData() {
    await openMoreMenu();
    await click(byText("Clear Table Data", ".v-list-item"));
    await waitUntil(() => !!dialog("Clear Table State"));
    return dialog("Clear Table State")!;
  }

  const option = (content: HTMLElement, value: string) =>
    content.querySelector<HTMLInputElement>(`input[type="checkbox"][value="${CSS.escape(value)}"]`)!;

  async function prepareState() {
    const w = await mountDataTable({ headers, data, hardFilters, options: noSelect });
    const store = useDatatablesStore();
    // State is only persisted once the table has hashed its headers, so wait for that first
    await waitUntil(() => !!store.getCurrentTable("cars")?.options.hash);
    w.vm.updateAdvancedFilter("model", "a");
    store.setData({ table_id: "cars", name: "search", value: { query: "x" } });
    store.setData({ table_id: "cars", name: "hardFilters", value: { query: { audi: hardFilters[0] } } });
    store.setData({ table_id: "cars", name: "options", value: { state: { itemsPerPage: 5 }, columns: { selected: ["make"], sorted: ["make", "model"] } } });
    await flushPromises();
    return { w, store };
  }

  it("preselects search and advanced filters", async () => {
    await mountDataTable({ headers, data });
    const content = await openClearData();

    expect(option(content, "search").checked).toBe(true);
    expect(option(content, "advancedFilters").checked).toBe(true);
    expect(option(content, "hardFilters").checked).toBe(false);
    expect(option(content, "options").checked).toBe(false);
  });

  it("clears only the selected parts and emits refresh-table", async () => {
    const { w, store } = await prepareState();
    const content = await openClearData();

    await submit(content, "Clear Table Data");

    await waitUntil(() => expect(w.emitted("refreshTable")).toHaveLength(1));
    // The remount resets the table in the store and restores the saved state asynchronously
    // (after hashing the headers), so wait for it to settle and re-read the replaced state object
    await waitUntil(() => {
      const state = store.getCurrentTable("cars")!;
      expect(state.search.query).toBe("");
      expect(state.advancedFilters.query).toEqual({});
      expect(state.hardFilters.query).toEqual({ audi: expect.objectContaining({ value: "audi" }) });
      expect(state.options.columns.selected).toEqual(["make"]);
    });
  });

  it("clears everything when every part is selected", async () => {
    const { w, store } = await prepareState();
    const content = await openClearData();

    await click(option(content, "hardFilters"));
    await click(option(content, "options"));
    await submit(content, "Clear Table Data");

    await waitUntil(() => expect(w.emitted("refreshTable")).toHaveLength(1));
    // After the remount the table starts from its defaults again
    await waitUntil(() => expect(columnTitles(w)).toEqual(["Make", "Model"]));
    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    // The remount restores state asynchronously, so wait for it to settle
    await waitUntil(() => expect(store.getCurrentTable("cars")!.hardFilters.query).toEqual({}));
  });
});
