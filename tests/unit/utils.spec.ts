import type { Header } from "@/types";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h } from "vue";
import { applyUserColumns } from "@/utils/applyUserColumns";
import { CellRender } from "@/utils/cellRender";
import compareValues from "@/utils/compareValues";
import datetimeFormatter from "@/utils/datetimeFormatter";
import deepClone from "@/utils/deepClone";
import { deepEqual } from "@/utils/deepEqual";
import { escapeKeyString } from "@/utils/escapeKeyString";
import { getAdvancedFilter } from "@/utils/getAdvancedFilter";
import { getCurrentFormattedDate } from "@/utils/getCurrentFormattedDate";
import { getValueByStringPath } from "@/utils/getValueByStringPath";

describe("compareValues", () => {
  it.each([
    [5, 3, ">", true],
    [3, 5, ">", false],
    [3, 5, "<", true],
    [5, 5, "<", false],
    [5, 5, ">=", true],
    [4, 5, ">=", false],
    [5, 5, "<=", true],
    [6, 5, "<=", false],
    [5, 5, "=", true],
    [5, 6, "=", false],
  ] as const)("%d %s %d is %s", (a, b, op, expected) => {
    expect(compareValues(a, b, op)).toBe(expected);
  });

  it("throws on an unknown operator", () => {
    expect(() => compareValues(1, 2, "!=" as never)).toThrow("Invalid operator: !=");
  });
});

describe("deepEqual", () => {
  it("compares primitives", () => {
    expect(deepEqual(1, 1)).toBe(true);
    expect(deepEqual("a", "a")).toBe(true);
    expect(deepEqual(1, "1")).toBe(false);
    expect(deepEqual(Number.NaN, Number.NaN)).toBe(false);
  });

  it("treats null and undefined as different from everything but themselves", () => {
    expect(deepEqual(null, null)).toBe(true);
    expect(deepEqual(undefined, undefined)).toBe(true);
    expect(deepEqual(null, undefined)).toBe(false);
    expect(deepEqual(null, {})).toBe(false);
    expect(deepEqual({}, undefined)).toBe(false);
  });

  it("compares dates by time", () => {
    expect(deepEqual(new Date(1000), new Date(1000))).toBe(true);
    expect(deepEqual(new Date(1000), new Date(2000))).toBe(false);
  });

  it("compares regular expressions by source and flags", () => {
    expect(deepEqual(/a/g, /a/g)).toBe(true);
    expect(deepEqual(/a/g, /a/i)).toBe(false);
  });

  it("compares arrays element by element", () => {
    expect(deepEqual([1, [2, 3]], [1, [2, 3]])).toBe(true);
    expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
  });

  it("compares nested objects regardless of key order", () => {
    expect(deepEqual({ a: 1, b: { c: [1] } }, { b: { c: [1] }, a: 1 })).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(deepEqual({ a: 1, b: 2 }, { a: 1, c: 2 })).toBe(false);
    expect(deepEqual({ a: { b: 1 } }, { a: { b: 2 } })).toBe(false);
  });
});

describe("deepClone", () => {
  it("returns primitives and null unchanged", () => {
    expect(deepClone(5)).toBe(5);
    expect(deepClone("x")).toBe("x");
    expect(deepClone(null)).toBe(null);
  });

  it("returns a deep copy of objects", () => {
    const source = { a: { b: [1, 2] } };
    const copy = deepClone(source);

    expect(copy).toEqual(source);
    expect(copy).not.toBe(source);
    expect(copy.a).not.toBe(source.a);

    copy.a.b.push(3);
    expect(source.a.b).toEqual([1, 2]);
  });
});

describe("escapeKeyString", () => {
  it("replaces every non-alphanumeric character with an underscore", () => {
    expect(escapeKeyString("user.address-line 1")).toBe("user_address_line_1");
    expect(escapeKeyString("abc123")).toBe("abc123");
    expect(escapeKeyString("ά")).toBe("_");
  });
});

describe("getValueByStringPath", () => {
  const obj = { a: { b: { c: 42 } }, list: [{ name: "first" }, { name: "second" }] };

  it("reads nested properties", () => {
    expect(getValueByStringPath(obj, "a.b.c")).toBe(42);
  });

  it("reads array indexes", () => {
    expect(getValueByStringPath(obj, "list[1].name")).toBe("second");
  });

  it("returns undefined for missing paths without throwing", () => {
    expect(getValueByStringPath(obj, "a.x.y")).toBeUndefined();
    expect(getValueByStringPath(obj, "missing[0].name")).toBeUndefined();
  });
});

describe("getAdvancedFilter", () => {
  it("returns the filter config when present", () => {
    const advancedFilter = { component: "comparison" as const };
    expect(getAdvancedFilter({ key: "a", advancedFilter } as Header)).toBe(advancedFilter);
  });

  it("returns undefined when the filter is disabled or missing", () => {
    expect(getAdvancedFilter({ key: "a", advancedFilter: false } as Header)).toBeUndefined();
    expect(getAdvancedFilter({ key: "a" } as Header)).toBeUndefined();
    expect(getAdvancedFilter(null)).toBeUndefined();
    expect(getAdvancedFilter()).toBeUndefined();
  });
});

describe("getCurrentFormattedDate", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formats today's date as YYYY-MM-DD with zero padding", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 0, 5, 12));
    expect(getCurrentFormattedDate()).toBe("2024-01-05");
  });
});

describe("datetimeFormatter", () => {
  it("returns a dash for empty values", () => {
    expect(datetimeFormatter(null)).toBe("-");
    expect(datetimeFormatter(undefined)).toBe("-");
    expect(datetimeFormatter("")).toBe("-");
  });

  it("formats in UTC when asked", () => {
    expect(datetimeFormatter("2024-03-15T08:05:09Z", true)).toBe("03/15/2024 08:05:09");
  });

  it("formats in the Europe/Athens time zone by default", () => {
    // Athens is UTC+2 in winter
    expect(datetimeFormatter("2024-01-15T08:05:09Z")).toBe("01/15/2024 10:05:09");
  });
});

describe("CellRender", () => {
  it("renders a string", () => {
    const wrapper = mount(CellRender, { props: { render: "hello" } });
    expect(wrapper.text()).toBe("hello");
  });

  it("calls a render function with props and params merged", () => {
    const render = vi.fn((p: Record<string, unknown>) => h("span", `${p.a}-${p.b}`));
    const wrapper = mount(CellRender, { props: { render, props: { a: 1, b: 1 }, params: { b: 2 } } });

    expect(render).toHaveBeenCalledWith({ a: 1, b: 2 });
    expect(wrapper.html()).toBe("<span>1-2</span>");
  });

  it("renders a component with the merged props", () => {
    const Child = { props: ["label"], render(this: { label: string }) {
      return h("em", this.label);
    } };
    const wrapper = mount(CellRender, { props: { render: Child, params: { label: "cell" } } });

    expect(wrapper.html()).toBe("<em>cell</em>");
  });
});

describe("applyUserColumns", () => {
  const keys = ["a", "b", "c"];
  const current = { selected: ["a", "b"], sorted: ["c", "b", "a"] };

  it("replaces selected and sorted, dropping unknown keys", () => {
    expect(applyUserColumns(current, { selected: ["c", "x"], sorted: ["a", "x", "b", "c"] }, keys)).toEqual({
      selected: ["c"],
      sorted: ["a", "b", "c"],
    });
  });

  it("keeps the current order when only selected is given", () => {
    expect(applyUserColumns(current, { selected: ["a"] }, keys)).toEqual({ selected: ["a"], sorted: ["c", "b", "a"] });
  });

  it("puts unlisted columns after a partial sorted list", () => {
    expect(applyUserColumns(current, { sorted: ["a"] }, keys)).toEqual({ selected: ["a", "b"], sorted: ["a", "c", "b"] });
  });
});
