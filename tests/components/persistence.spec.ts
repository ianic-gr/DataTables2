import { describe, expect, it } from "vitest";
import type { DataItem, Header, TableState } from "@/types";
import { byText, cleanupDataTables, columnTitles, firstColumn, mountDataTable, waitUntil } from "../helpers";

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

async function sha256(input: string) {
  const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Writes saved state the way the library does, for the given headers. */
type SavedState = Partial<Omit<TableState, "options">> & { options?: Partial<TableState["options"]> };

async function saveState(state: SavedState, forHeaders = headers) {
  const full: TableState = {
    id: "cars",
    search: { query: "" },
    advancedFilters: { query: {} },
    hardFilters: { query: {} },
    ...state,
    options: { hash: await sha256(JSON.stringify(forHeaders)), columns: {}, state: {}, ...state.options },
  };
  localStorage.setItem("datatables-state", JSON.stringify([full]));
  localStorage.setItem("datatables-state-v", "5");
}

const savedTable = (): TableState | undefined =>
  JSON.parse(localStorage.getItem("datatables-state") ?? "[]").find((t: TableState) => t.id === "cars");

describe("state persistence", () => {
  it("saves filters, columns and paging to localStorage", async () => {
    const w = await mountDataTable({ headers, data, options: { ...noSelect, itemsPerPage: 25 } });

    w.vm.updateAdvancedFilter("make", "audi");

    await waitUntil(() => {
      const saved = savedTable()!;
      expect(saved.advancedFilters.query).toEqual({ make: { value: "audi", comparison: "=" } });
      expect(saved.options.columns).toEqual({ selected: ["make", "model", "year"], sorted: ["make", "model", "year"] });
      expect(saved.options.state).toMatchObject({ page: 1, itemsPerPage: 25 });
    });
    expect(localStorage.getItem("datatables-state-v")).toBe("5");
  });

  it("restores filters after a remount", async () => {
    const first = await mountDataTable({ headers, data, options: noSelect });
    first.vm.updateAdvancedFilter("make", "bmw");
    await waitUntil(() => expect(savedTable()?.advancedFilters.query).toHaveProperty("make"));
    cleanupDataTables();

    const second = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(second)).toEqual(["BMW"]));
    expect(byText("Make: bmw", ".v-chip")).toBeDefined();
  });

  it("restores column selection and order", async () => {
    await saveState({ options: { columns: { selected: ["year", "make"], sorted: ["year", "model", "make"] } } });

    const w = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(columnTitles(w)).toEqual(["Year", "Make"]));
  });

  it("restores the page size and page", async () => {
    await saveState({ options: { state: { itemsPerPage: 1, page: 3 } } });

    const w = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]));
  });

  it("restores the search", async () => {
    await saveState({ search: { query: "panda" } });

    const w = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]));
  });

  it("restores active hard filters", async () => {
    const hardFilters = [{ text: "Audi", value: "audi", args: { make: { value: "audi" } } }];
    await saveState({ hardFilters: { query: { audi: hardFilters[0]! } } });

    const w = await mountDataTable({ headers, data, hardFilters, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi"]));
    await waitUntil(() => expect(w.find(".v-chip.text-primary").text()).toBe("Audi"));
  });

  it("drops saved state when the headers change", async () => {
    await saveState({ search: { query: "panda" } }, [{ key: "make" }]);

    const w = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    await waitUntil(() => expect(savedTable()?.search.query).toBe(""));
  });

  it("keeps saved state when only header functions change", async () => {
    const withFunctions: Header[] = headers.map((h) => ({ ...h, value: (item: DataItem) => item[h.key] }));
    await saveState({ search: { query: "panda" } }, headers);

    const w = await mountDataTable({ headers: withFunctions, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Fiat"]));
  });

  it("drops saved state from an older storage version", async () => {
    await saveState({ search: { query: "panda" } });
    localStorage.setItem("datatables-state-v", "4");

    const w = await mountDataTable({ headers, data, options: noSelect });

    await waitUntil(() => expect(firstColumn(w)).toEqual(["Audi", "BMW", "Fiat"]));
    expect(localStorage.getItem("datatables-state-v")).toBe("5");
  });

  it("keeps the state of each table id separate", async () => {
    const hardFilters = [{ text: "Audi", value: "audi", args: { make: { value: "audi" } } }];
    const tableA = await mountDataTable({ id: "a", headers, data, hardFilters, options: noSelect });
    const tableB = await mountDataTable({ id: "b", headers, data, hardFilters, options: noSelect });
    await waitUntil(() => tableA.find(".v-chip").exists());

    await tableA.find(".v-chip").trigger("click");

    await waitUntil(() => expect(firstColumn(tableA)).toEqual(["Audi"]));
    await waitUntil(() => {
      const saved = JSON.parse(localStorage.getItem("datatables-state")!) as TableState[];
      expect(saved.find((t) => t.id === "a")?.hardFilters.query).toHaveProperty("audi");
      expect(saved.find((t) => t.id === "b")?.hardFilters.query ?? {}).toEqual({});
    });
    expect(firstColumn(tableB)).toEqual(["Audi", "BMW", "Fiat"]);
  });

  // BUG: updateAdvancedFilter() sends on the global "advancedFilters" event bus, which the
  // filter dialog of every mounted table listens to, so it filters every table on the page.
  // Remove `.fails` once the event is scoped to the table it was called on.
  it.fails("updateAdvancedFilter() only filters the table it was called on", async () => {
    const tableA = await mountDataTable({ id: "a", headers, data, options: noSelect });
    const tableB = await mountDataTable({ id: "b", headers, data, options: noSelect });

    tableA.vm.updateAdvancedFilter("make", "audi");
    await waitUntil(() => expect(firstColumn(tableA)).toEqual(["Audi"]));

    expect(firstColumn(tableB)).toEqual(["Audi", "BMW", "Fiat"]);
  });
});
