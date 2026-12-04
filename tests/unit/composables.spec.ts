import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { flushPromises } from "@vue/test-utils";
import { useTableState } from "@/composables/useTableState";
import { useDatastate } from "@/composables/useDataState";
import { useUserState } from "@/composables/useUserState";
import { useRefreshTable } from "@/composables/useRefreshTable";
import { useColumns } from "@/composables/useColumns";
import { useAdvancedFilters } from "@/composables/useAdvancedFilters";
import { useCellRendererFrameworks } from "@/composables/useCellRendererFrameworks";
import { useDatatablesStore } from "@/stores/DatatablesStore";
import type { Header, TableState } from "@/types";
import { makeTableProps, withSetup } from "../helpers";

const headers: Header[] = [{ key: "a" }, { key: "b" }, { key: "c" }];

describe("useTableState", () => {
  it("exposes the search, filters and options of the current table", () => {
    const { result, store, tableProps } = withSetup(() => useTableState(), { tableProps: makeTableProps({ headers }) });

    store.setData({ table_id: tableProps.id, name: "search", value: { query: "foo" } });
    store.setData({ table_id: tableProps.id, name: "advancedFilters", value: { query: { a: { value: 1 } } } });
    store.setData({ table_id: tableProps.id, name: "hardFilters", value: { query: { x: { text: "X" } } } });

    expect(result.searchState.value).toBe("foo");
    expect(result.advancedFiltersState.value).toEqual({ a: { value: 1 } });
    expect(result.hardFiltersState.value).toEqual({ x: { text: "X" } });
  });

  it("returns the selected headers in their sorted order", () => {
    const { result, store, tableProps } = withSetup(() => useTableState(), { tableProps: makeTableProps({ headers }) });

    store.setData({
      table_id: tableProps.id,
      name: "options",
      value: { columns: { selected: ["a", "c"], sorted: ["c", "b", "a", "gone"] } },
    });

    expect(result.headersState.value!.map((h) => h.key)).toEqual(["c", "a"]);
  });

  it("returns null headers when the table has no columns", () => {
    const { result } = withSetup(() => useTableState());
    expect(result.headersState.value).toBeNull();
  });

  it("saves paging state into the table options", () => {
    const { result, store, tableProps } = withSetup(() => useTableState());
    result.saveTableOptions({ page: 3, itemsPerPage: 25 });
    expect(store.getCurrentTable(tableProps.id)!.options.state).toEqual({ page: 3, itemsPerPage: 25 });
  });
});

describe("useDatastate", () => {
  const props = { id: "t1", headers };

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  const savedState = (hash: string | null): TableState => ({
    id: "t1",
    search: { query: "saved" },
    advancedFilters: { query: {} },
    hardFilters: { query: {} },
    options: { hash, columns: {}, state: {} },
  });

  it("clears old storage when the storage version changes", async () => {
    localStorage.setItem("datatables-state", JSON.stringify([savedState(null)]));
    localStorage.setItem("datatables-state-v", "4");
    useDatatablesStore().addTable({ table_id: "t1" });

    const { result } = withSetup(() => useDatastate(props), { addTable: false, pinia: createPinia() });
    await result.checkTableState();

    expect(localStorage.getItem("datatables-state")).toBeNull();
    expect(localStorage.getItem("datatables-state-v")).toBe("5");
  });

  it("keeps saved state whose hash matches the headers", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const hash = await useDatatablesStore().hashString(JSON.stringify(headers));
    localStorage.setItem("datatables-state", JSON.stringify([savedState(hash)]));
    localStorage.setItem("datatables-state-v", "5");

    const { result } = withSetup(() => useDatastate(props), { pinia, tableProps: makeTableProps({ id: "t1", headers }) });
    await result.checkTableState();

    expect(result.dataStateGet()).toEqual(savedState(hash));
  });

  it("drops saved state when the headers changed", async () => {
    localStorage.setItem("datatables-state", JSON.stringify([savedState("old-hash")]));
    localStorage.setItem("datatables-state-v", "5");

    const { result } = withSetup(() => useDatastate(props), { tableProps: makeTableProps({ id: "t1", headers }) });
    await result.checkTableState();

    expect(result.dataStateGet()).toBeUndefined();
  });

  it("writes table state to localStorage once the table has a hash", async () => {
    const { result, store } = withSetup(() => useDatastate(props), { tableProps: makeTableProps({ id: "t1", headers }) });
    await result.checkTableState();

    await vi.waitFor(() => expect(result.dataStateGet()).toBeDefined());
    store.setData({ table_id: "t1", name: "search", value: { query: "persist me" } });
    await flushPromises();
    await nextTick();

    await vi.waitFor(() => expect(result.dataStateGet()!.search.query).toBe("persist me"));
    expect(JSON.parse(localStorage.getItem("datatables-state")!)).toHaveLength(1);
  });

  it("deletes all stored state", () => {
    localStorage.setItem("datatables-state", "[]");
    localStorage.setItem("datatables-state-v", "5");

    const { result } = withSetup(() => useDatastate(props));
    result.deleteDataStorage();

    expect(localStorage.getItem("datatables-state")).toBeNull();
    expect(localStorage.getItem("datatables-state-v")).toBeNull();
  });
});

describe("useUserState", () => {
  it("is shared between callers and only updates the given parts", () => {
    const first = withSetup(() => useUserState()).result;
    const second = withSetup(() => useUserState()).result;

    first.setUserOptions({ state: { page: 2 } });
    expect(second.storeOptions.state.value).toEqual({ page: 2 });

    second.setUserOptions({ columns: { selected: ["a"] } });
    expect(first.storeOptions.state.value).toEqual({ page: 2 });
    expect(first.storeOptions.columns.value).toEqual({ selected: ["a"] });
  });
});

describe("header menu composables", () => {
  it("useRefreshTable shows nothing for client tables", () => {
    const { result } = withSetup(() => useRefreshTable(), { provide: { busEmits: vi.fn() } });
    expect(result.refreshTableItems.value).toEqual([]);
  });

  it("useRefreshTable emits refetchData for server tables", () => {
    const busEmits = vi.fn();
    const tableProps = makeTableProps({ api: { get: vi.fn() } });
    const { result } = withSetup(() => useRefreshTable(), { tableProps, provide: { busEmits } });

    const [item] = result.refreshTableItems.value;
    expect(item).toMatchObject({ title: "Refresh", prependIcon: "mdi-refresh" });

    item!.onClick!();
    expect(busEmits).toHaveBeenCalledWith("refetchData");
  });

  it("useColumns opens the columns dialog", () => {
    const { result } = withSetup(() => useColumns());
    const openDialog = vi.fn();
    result.columnsRef.value = { openDialog };

    const [item] = result.columnsItems.value;
    expect(item).toMatchObject({ title: "Columns", prependIcon: "mdi-view-column-outline" });
    item!.onClick!();
    expect(openDialog).toHaveBeenCalled();
  });

  it("useAdvancedFilters counts active filters and opens the dialog", () => {
    const { result, store, tableProps } = withSetup(() => useAdvancedFilters());

    expect(result.activeAdvancedFilters.value).toBe(0);
    store.setData({ table_id: tableProps.id, name: "advancedFilters", value: { query: { a: { value: 1 }, b: { value: 2 } } } });
    expect(result.activeAdvancedFilters.value).toBe(2);

    const [item] = result.advancedFiltersItems.value;
    expect(item!.title).toBe("Advanced Filters");
    item!.onClick!();
    expect(result.advancedFiltersDialog.value).toBe(true);
  });
});

describe("useCellRendererFrameworks", () => {
  it("exposes the built-in cell components", () => {
    const frameworks = useCellRendererFrameworks();
    expect(Object.keys(frameworks)).toEqual(["DTActionButtons", "DTButton", "DTLink"]);
  });
});

describe("plugin install", () => {
  it("merges user options over the defaults", async () => {
    const { default: plugin } = await import("@/plugins/dataTables");
    const provide = vi.fn();
    const component = vi.fn();

    plugin.install({ provide, component } as never, { options: { color: "red" }, header: { icons: { search: "my-search" } } });

    const [key, options] = provide.mock.calls[0]!;
    expect(key).toBe("datatablesPluginOptions");
    expect(options.options).toMatchObject({ color: "red", fixedHeader: true, showSelect: true });
    expect(options.header.icons).toMatchObject({ search: "my-search", refresh: "mdi-refresh" });
    expect(component).toHaveBeenCalledWith("DataTable", expect.anything());
  });
});

