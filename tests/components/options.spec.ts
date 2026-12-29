import type { DataItem, Header } from "@/types";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, markRaw } from "vue";
import { useCellRendererFrameworks } from "@/composables/useCellRendererFrameworks";
import {
  $,
  $$,
  byText,
  click,
  createTestI18n,
  firstColumn,
  mountDataTable,
  openMoreMenu,
  resizeTo,
  waitUntil,
} from "../helpers";

const headers: Header[] = [
  { key: "make", title: "Make" },
  { key: "model", title: "Model" },
];

const data: DataItem[] = [
  { id: 1, make: "Audi", model: "A4" },
  { id: 2, make: "BMW", model: "X5" },
];

const noSelect = { showSelect: false };

const marker = (className: string, text = className) =>
  markRaw(defineComponent({ props: { params: Object }, setup: () => () => h("div", { class: className }, text) }));

describe("header options", () => {
  it("shows the header toolbar by default", async () => {
    const w = await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-options"));

    expect(w.find(".v-card-title").exists()).toBe(true);
    expect(byText("Search")).toBeDefined();
  });

  it.each([false, null])("hides the whole header when header is %s", async (header) => {
    const w = await mountDataTable({ headers, data, options: { header } as never });

    expect(w.find(".v-card-title").exists()).toBe(false);
  });

  it("adds header.components.toolbar after the filters", async () => {
    await mountDataTable({ headers, data, options: { header: { components: { toolbar: marker("my-toolbar") } } } });

    await waitUntil(() => expect($("#header-toolbar.my-toolbar")).not.toBeNull());
  });

  it("replaces built-in header parts with header.components", async () => {
    await mountDataTable({
      headers,
      data,
      options: { header: { components: { search: marker("my-search"), options: marker("my-options") } } },
    });

    await waitUntil(() => expect($(".my-search")).not.toBeNull());
    expect($(".my-options")).not.toBeNull();
    expect(byText("Search")).toBeUndefined();
    expect($("#header-options")).toBeNull();
  });

  it("replaces the hard filter chips with header.components.hardFilters", async () => {
    await mountDataTable({
      headers,
      data,
      hardFilters: [{ text: "Chip" }],
      options: { header: { components: { hardFilters: marker("my-chips") } } },
    });

    await waitUntil(() => expect($("#header-hardFilters.my-chips")).not.toBeNull());
  });

  it("lists Print and Clear Table Data in the More menu", async () => {
    await mountDataTable({ headers, data });

    expect(await openMoreMenu()).toEqual(["Print", "Clear Table Data"]);
  });

  it("adds globalButtons to the More menu", async () => {
    const onClick = vi.fn();
    await mountDataTable({
      headers,
      data,
      options: { globalButtons: [{ title: "Import", prependIcon: "mdi-upload", onClick }] },
    });

    expect(await openMoreMenu()).toEqual(["Print", "Import", "Clear Table Data"]);
    await click(byText("Import", ".v-list-item"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("merges header.export.buttons into Print and the Download menu", async () => {
    await mountDataTable({ headers, data, options: { header: { export: { buttons: { disabled: true } } } } });

    await openMoreMenu();
    expect(byText("Print", ".v-list-item")!.classList).toContain("v-list-item--disabled");

    await click($("#header-download"));
    await waitUntil(() => !!byText("Export CSV", ".v-list-item"));
    for (const title of ["Export Excel", "Export CSV", "Export PDF"]) {
      expect(byText(title, ".v-list-item")!.classList).toContain("v-list-item--disabled");
    }
  });

  it("lists the three export formats in the Download menu", async () => {
    await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-download"));

    await click($("#header-download"));

    await waitUntil(() =>
      expect($$(".options-list .v-list-item").map((i) => i.textContent?.trim())).toEqual([
        "Export Excel",
        "Export CSV",
        "Export PDF",
      ]),
    );
  });

  it("uses the plugin icons", async () => {
    await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-options"));

    expect($("#header-options .mdi-dots-vertical")).not.toBeNull();
    expect($("#header-columns .mdi-view-column-outline")).not.toBeNull();
    expect($("#header-download .mdi-tray-arrow-down")).not.toBeNull();
  });
});

describe("narrow tables", () => {
  it("moves Columns, Download and Refresh into the More menu below 950px", async () => {
    const api = { get: vi.fn(async () => ({ data, total: 2 })) };
    const w = await mountDataTable({ headers, api });
    await waitUntil(() => !!$("#header-columns") && !!$("#header-refreshTable"));

    await resizeTo(w.find(".v-table").element, 949);

    await waitUntil(() => expect($("#header-columns")).toBeNull());
    expect($("#header-download")).toBeNull();
    expect($("#header-refreshTable")).toBeNull();
    expect(await openMoreMenu()).toEqual([
      "Columns",
      "Print",
      "Export Excel",
      "Export CSV",
      "Export PDF",
      "Refresh",
      "Clear Table Data",
    ]);
  });

  it("keeps the full header at 950px and wider", async () => {
    const w = await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-columns"));

    await resizeTo(w.find(".v-table").element, 950);

    expect($("#header-columns")).not.toBeNull();
  });

  it("opens the columns dialog from the More menu", async () => {
    const w = await mountDataTable({ headers, data });
    await waitUntil(() => !!$("#header-columns"));
    await resizeTo(w.find(".v-table").element, 600);
    await waitUntil(() => expect($("#header-columns")).toBeNull());

    await openMoreMenu();
    await click(byText("Columns", ".v-list-item"));

    await waitUntil(() =>
      expect($$(".v-overlay--active").some((o) => o.textContent?.includes("Select Columns"))).toBe(true),
    );
  });
});

describe("table options", () => {
  it("passes Vuetify props through to the data table", async () => {
    const w = await mountDataTable({ headers, data, options: { ...noSelect, density: "compact", hover: true } });

    expect(w.find(".v-table").classes()).toEqual(expect.arrayContaining(["v-table--density-compact", "v-table--hover"]));
  });

  it("uses fixed header and footer by default", async () => {
    const w = await mountDataTable({ headers, data });

    expect(w.find(".v-table").classes()).toEqual(
      expect.arrayContaining(["v-table--fixed-header", "v-table--fixed-footer"]),
    );
  });

  it("lets table options override the plugin defaults", async () => {
    const w = await mountDataTable({ headers, data, options: { fixedHeader: false } });

    expect(w.find(".v-table").classes()).not.toContain("v-table--fixed-header");
  });

  it("renders expandedRowRenderer with the row in params", async () => {
    const Expanded = markRaw(
      defineComponent({
        props: { params: { type: Object, required: true } },
        setup: (props) => () => h("div", { class: "expanded" }, `Details of ${props.params.item.make}`),
      }),
    );
    const w = await mountDataTable({ headers, data, options: { ...noSelect, showExpand: true, expandedRowRenderer: Expanded } });

    await click(w.find("tbody tr .v-data-table__td button").element);

    await waitUntil(() => expect(w.find(".expandable-row .expanded").text()).toBe("Details of Audi"));
    expect(w.find(".expandable-row td").attributes("colspan")).toBe("3");
  });

  it("supports v-model row selection (showSelect is on by default)", async () => {
    // DataTable passes v-model straight through to the Vuetify table
    const onUpdate = vi.fn();
    const w = await mountDataTable({ headers, data, "modelValue": [], "onUpdate:modelValue": onUpdate });

    await click(w.find('tbody tr input[type="checkbox"]').element);

    await waitUntil(() => expect(onUpdate).toHaveBeenLastCalledWith([1]));
  });

  it("passes fallthrough attributes to the card", async () => {
    const w = await mountDataTable({ headers, data }, { attrs: { class: "mb-4", elevation: 0 } });

    expect(w.find(".datatables-v2 > .v-card").classes()).toEqual(expect.arrayContaining(["mb-4", "elevation-0"]));
  });

  it("renders the Vuetify value for locked columns, ignoring cell()", async () => {
    const locked: Header[] = [{ key: "make", title: "Make", lock: true, cell: () => h("b", { class: "custom" }, "custom") }];
    const w = await mountDataTable({ headers: locked, data, options: noSelect });

    expect(w.find(".custom").exists()).toBe(false);
    expect(firstColumn(w)).toEqual(["Audi", "BMW"]);
  });
});

describe("cell renderers", () => {
  const { DTLink, DTButton, DTActionButtons } = useCellRendererFrameworks();

  it("DTLink renders a router link when to is set", async () => {
    const w = await mountDataTable({
      headers: [{ key: "make", title: "Make", cell: ({ value }) => h(DTLink, { options: { text: value, to: `/cars/${value}` } }) }],
      data,
      options: noSelect,
    });

    await waitUntil(() => expect(w.findAll("tbody a").map((a) => a.attributes("href"))).toEqual(["/cars/Audi", "/cars/BMW"]));
    expect(w.find("tbody a").text()).toBe("Audi");
  });

  it("DTLink renders a plain anchor without to", async () => {
    const w = await mountDataTable({
      headers: [
        { key: "make", title: "Make", cell: ({ value }) => h(DTLink, { options: { text: value, to: undefined, href: "https://example.com", target: "_blank", class: "ext" } }) },
      ],
      data,
      options: noSelect,
    });

    const link = w.find("tbody a.ext");
    expect(link.attributes()).toMatchObject({ href: "https://example.com", target: "_blank" });
    expect(link.text()).toBe("Audi");
  });

  it("DTButton and DTActionButtons drop a javascript: href", async () => {
    const href = "javascript:alert(1)";
    const w = await mountDataTable({
      headers: [
        { key: "make", title: "Make", cell: () => h(DTButton, { options: { text: "Open", href } }) },
        { key: "actions", title: "Actions", cell: () => h(DTActionButtons, { buttons: [{ title: "Unsafe", href }, { title: "Safe", href: "/cars" }] }) },
      ],
      data,
      options: noSelect,
    });

    await click(w.findAll("tbody .v-btn")[1]!.element);
    await waitUntil(() => !!byText("Unsafe", ".action-buttons .v-list-item"));

    expect($$("[href^='javascript']")).toEqual([]);
    expect(byText("Safe", ".action-buttons .v-list-item")!.getAttribute("href")).toBe("/cars");
  });

  it("DTButton renders a v-btn with the given props", async () => {
    const onClick = vi.fn();
    const w = await mountDataTable({
      headers: [{ key: "make", title: "Make", cell: ({ item }) => h(DTButton, { options: { text: `Open ${item.make}`, color: "success", onClick } }) }],
      data,
      options: noSelect,
    });

    const button = w.find("tbody .v-btn");
    expect(button.text()).toBe("Open Audi");
    expect(button.classes()).toContain("bg-success");
    await button.trigger("click");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("DTActionButtons opens a menu of actions", async () => {
    const edit = vi.fn();
    const w = await mountDataTable({
      headers: [
        {
          key: "actions",
          title: "Actions",
          cell: ({ item }) =>
            h(DTActionButtons, {
              buttons: [
                { title: "Edit", prependIcon: "mdi-pencil", onClick: () => edit(item) },
                { title: "Delete", class: "text-error" },
              ],
            }),
        },
      ],
      data,
      options: noSelect,
    });

    const trigger = w.findAll("tbody .v-btn")[1]!;
    expect(trigger.find(".mdi-dots-vertical").exists()).toBe(true);
    await click(trigger.element);
    await waitUntil(() => !!byText("Edit", ".action-buttons .v-list-item"));

    expect($$(".action-buttons .v-list-item").map((i) => i.textContent?.trim())).toEqual(["Edit", "Delete"]);
    await click(byText("Edit", ".action-buttons .v-list-item"));
    expect(edit).toHaveBeenCalledWith(data[1]);
  });

  it("renders a Vuetify component returned by cell()", async () => {
    const { VChip } = await import("vuetify/components");
    const w = await mountDataTable({
      headers: [{ key: "make", title: "Make", cell: ({ value }) => h(VChip, { size: "small" }, () => value) }],
      data,
      options: noSelect,
    });

    expect(w.findAll("tbody .v-chip").map((c) => c.text())).toEqual(["Audi", "BMW"]);
  });
});

describe("internationalisation", () => {
  it("follows the vue-i18n locale", async () => {
    const i18n = createTestI18n();
    i18n.global.locale.value = "de";
    await mountDataTable({ headers, data }, { i18n });
    await waitUntil(() => !!$("#header-options"));

    expect($("#header-options")!.textContent?.trim()).toBe("Mehr");
  });

  it("updates the strings when the locale changes", async () => {
    const i18n = createTestI18n();
    await mountDataTable({ headers, data }, { i18n });
    await waitUntil(() => !!$("#header-options"));
    const english = $("#header-options")!.textContent?.trim();

    i18n.global.locale.value = "el";

    await waitUntil(() => expect($("#header-options")!.textContent?.trim()).not.toBe(english));
    const { el } = await import("../../lib/locale/index.js");
    expect($("#header-options")!.textContent?.trim()).toBe(el.more);
  });

  it("translates the virtual footer", async () => {
    const i18n = createTestI18n();
    i18n.global.locale.value = "pt";
    const { pt } = await import("../../lib/locale/index.js");
    await mountDataTable({ headers, data, virtual: true }, { i18n });

    await waitUntil(() => expect($(".dt-footer__stat-label")?.textContent?.trim()).toBe(pt.virtual.total));
  });
});
