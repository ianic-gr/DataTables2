import type { TableState } from "@/types";
import { flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useDatatablesHooksStore } from "@/stores/DatatablesHooksStore";
import { useDatatablesStore } from "@/stores/DatatablesStore";
import { useDocsStore } from "@/stores/docsStore";

beforeEach(() => {
  setActivePinia(createPinia());
});

describe("DatatablesStore", () => {
  it("adds a table with empty preset state", () => {
    const store = useDatatablesStore();
    store.addTable({ table_id: "t1" });

    expect(store.getCurrentTable("t1")).toEqual({
      id: "t1",
      search: { query: "" },
      advancedFilters: { query: {} },
      hardFilters: { query: {} },
      options: { hash: null, columns: {}, state: {} },
    });
  });

  it("replaces an existing table with the same id instead of duplicating it", () => {
    const store = useDatatablesStore();
    store.addTable({ table_id: "t1" });
    store.setData({ table_id: "t1", name: "search", value: { query: "audi" } });
    store.addTable({ table_id: "t1" });

    expect(store.tables).toHaveLength(1);
    expect(store.getCurrentTable("t1")!.search.query).toBe("");
  });

  it("returns undefined for an unknown table", () => {
    expect(useDatatablesStore().getCurrentTable("nope")).toBeUndefined();
  });

  it("setData updates only existing keys of the targeted section and table", () => {
    const store = useDatatablesStore();
    store.addTable({ table_id: "t1" });
    store.addTable({ table_id: "t2" });

    store.setData({ table_id: "t1", name: "search", value: { query: "bmw", unknown: 1 } });

    expect(store.getCurrentTable("t1")!.search).toEqual({ query: "bmw" });
    expect(store.getCurrentTable("t2")!.search.query).toBe("");
  });

  it("restoreData replaces the whole table state", () => {
    const store = useDatatablesStore();
    store.addTable({ table_id: "t1" });

    const saved: TableState = {
      id: "t1",
      search: { query: "saved" },
      advancedFilters: { query: { year: { value: 2020 } } },
      hardFilters: { query: {} },
      options: { hash: "abc", columns: { selected: ["year"] }, state: { page: 2 } },
    };
    store.restoreData({ table_id: "t1", data: saved });

    expect(store.getCurrentTable("t1")).toEqual(saved);
  });

  it("hashString returns a stable SHA-256 hex digest", async () => {
    const store = useDatatablesStore();
    const hash = await store.hashString("abc");

    expect(hash).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("setTableHash stores the hash of the headers", async () => {
    const store = useDatatablesStore();
    store.addTable({ table_id: "t1" });
    const headers = [{ key: "a" }];

    store.setTableHash({ table_id: "t1", headers });
    await vi.waitFor(() => expect(store.getCurrentTable("t1")!.options.hash).not.toBeNull());

    expect(store.getCurrentTable("t1")!.options.hash).toBe(await store.hashString(JSON.stringify(headers)));
  });
});

describe("DatatablesHooksStore", () => {
  it("calls a registered hook with its attributes", () => {
    const store = useDatatablesHooksStore();
    const hook = vi.fn();

    store.registerHook("onSave", hook);
    store.triggerHook("onSave", { id: 1 });

    expect(hook).toHaveBeenCalledWith({ id: 1 });
  });

  it("ignores hooks that were never registered", () => {
    expect(() => useDatatablesHooksStore().triggerHook("missing")).not.toThrow();
  });

  it("replaces a hook registered under the same key", () => {
    const store = useDatatablesHooksStore();
    const first = vi.fn();
    const second = vi.fn();

    store.registerHook("k", first);
    store.registerHook("k", second);
    store.triggerHook("k");

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });
});

describe("docsStore", () => {
  it("logs newest entries first with a JSON snapshot of the payload", async () => {
    const store = useDocsStore();
    const payload = { a: 1 };

    store.log("t1", "event", "first", payload);
    payload.a = 2;
    store.log("t1", "api", "second");
    await flushPromises();

    const [latest, earliest] = store.logs.t1!;
    expect(latest!.label).toBe("second");
    expect(latest!.payload).toBeUndefined();
    expect(earliest!.label).toBe("first");
    expect(JSON.parse(earliest!.payload!)).toEqual({ a: 1 });
    expect(latest!.id).toBeGreaterThan(earliest!.id);
  });

  it("keeps at most 200 entries per table", () => {
    const store = useDocsStore();
    for (let i = 0; i < 205; i++) {
      store.log("t1", "log", `entry ${i}`);
    }

    expect(store.logs.t1).toHaveLength(200);
    expect(store.logs.t1![0]!.label).toBe("entry 204");
  });

  it("clears the log of one table only", () => {
    const store = useDocsStore();
    store.log("t1", "log", "a");
    store.log("t2", "log", "b");

    store.clearLog("t1");

    expect(store.logs.t1).toEqual([]);
    expect(store.logs.t2).toHaveLength(1);
  });
});
