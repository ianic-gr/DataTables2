import { describe, expect, it } from "vitest";
import * as locales from "../../lib/locale/index.js";

const keysOf = (obj: Record<string, unknown>, prefix = ""): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keysOf(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe("locales", () => {
  const reference = keysOf(locales.en).sort();

  it.each(Object.keys(locales).filter((l) => l !== "en"))("%s has the same keys as en", (name) => {
    expect(keysOf((locales as Record<string, Record<string, unknown>>)[name]!).sort()).toEqual(reference);
  });

  it.each(Object.keys(locales))("%s has no empty strings", (name) => {
    const flat = (o: Record<string, unknown>): unknown[] =>
      Object.values(o).flatMap((v) => (v && typeof v === "object" ? flat(v as Record<string, unknown>) : [v]));

    for (const value of flat((locales as Record<string, Record<string, unknown>>)[name]!)) {
      expect(typeof value === "string" && value.trim().length > 0).toBe(true);
    }
  });
});
