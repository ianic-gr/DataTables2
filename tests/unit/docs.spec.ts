import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { toDebugJson } from "@/docs/debugFormat";
import { parseChangelog, parseMarkdown } from "@/docs/markdown";
import { docsNav } from "@/docs/nav";
import {
  readAllTableStates,
  readTableState,
  removeAllTableStates,
  removeTableState,
  STATE_KEY,
  VERSION_KEY,
} from "@/docs/tableStorage";

describe("toDebugJson", () => {
  it("serialises plain values like JSON.stringify", () => {
    expect(toDebugJson({ a: 1, b: [true] }, 0)).toBe('{"a":1,"b":[true]}');
  });

  it("keeps functions and undefined visible", () => {
    function named() {}
    const out = JSON.parse(toDebugJson({ fn: named, anon: (() => () => {})(), u: undefined }));

    expect(out).toEqual({ fn: "ƒ named()", anon: "ƒ anonymous()", u: "undefined" });
  });

  it("marks circular references", () => {
    const obj: Record<string, unknown> = { a: 1 };
    obj.self = obj;

    expect(JSON.parse(toDebugJson(obj))).toEqual({ a: 1, self: "[Circular]" });
  });

  it("names Vue components", () => {
    const out = JSON.parse(toDebugJson({ c: { __name: "MyCell", setup() {} }, d: { render() {} } }));

    expect(out).toEqual({ c: "<Component MyCell>", d: "<Component anonymous>" });
  });

  it("handles a bare undefined", () => {
    expect(toDebugJson(undefined)).toBe('"undefined"');
  });
});

describe("parseMarkdown", () => {
  it("parses headings, paragraphs and lists", () => {
    const md = ["# Title", "", "Some text", "on two lines.", "", "- one", "* two", "  continued", "", "### Small"].join("\n");

    expect(parseMarkdown(md)).toEqual([
      { type: "heading", level: 1, text: "Title" },
      { type: "paragraph", text: "Some text on two lines." },
      { type: "list", items: ["one", "two continued"] },
      { type: "heading", level: 3, text: "Small" },
    ]);
  });

  it("ends a list when a non-indented paragraph line follows", () => {
    expect(parseMarkdown("- item\nparagraph")).toEqual([
      { type: "list", items: ["item"] },
      { type: "paragraph", text: "paragraph" },
    ]);
  });

  it("ends a paragraph when a list starts", () => {
    expect(parseMarkdown("text\n- item")).toEqual([
      { type: "paragraph", text: "text" },
      { type: "list", items: ["item"] },
    ]);
  });

  it("returns nothing for empty input", () => {
    expect(parseMarkdown("")).toEqual([]);
  });
});

describe("parseChangelog", () => {
  it("splits releases and keeps the intro", () => {
    const md = ["# Changelog", "", "Intro text.", "", "## 1.1.0 - 2026-01-02", "- Fixed", "", "## Unreleased", "### Added", "- Thing"].join("\n");
    const { intro, releases } = parseChangelog(md);

    expect(intro).toEqual([{ type: "paragraph", text: "Intro text." }]);
    expect(releases).toHaveLength(2);
    expect(releases[0]).toMatchObject({ title: "1.1.0 - 2026-01-02", version: "1.1.0", date: "2026-01-02" });
    expect(releases[0]!.blocks).toEqual([{ type: "list", items: ["Fixed"] }]);
    expect(releases[1]).toMatchObject({ version: "Unreleased", date: "" });
    expect(releases[1]!.blocks).toHaveLength(2);
  });

  it("drops the brackets of Keep-a-Changelog version headings", () => {
    const { releases } = parseChangelog(["## [1.0.3] - 2026-12-18", "## [0.15.x] - 2026-07-31 to 2026-11-26"].join("\n"));

    expect(releases[0]).toMatchObject({ version: "1.0.3", date: "2026-12-18" });
    expect(releases[1]).toMatchObject({ version: "0.15.x", date: "2026-07-31 to 2026-11-26" });
  });
});

describe("docsNav", () => {
  it("lists every page in src/pages exactly once", () => {
    const pagesDir = resolve(process.cwd(), "src/pages");
    const pages = readdirSync(pagesDir)
      .filter((f) => f.endsWith(".vue"))
      .map((f) => (f === "index.vue" ? "/" : `/${f.replace(/\.vue$/, "")}`))
      .sort();
    const links = docsNav.flatMap((g) => g.items.map((i) => i.to));

    expect(new Set(links).size).toBe(links.length);
    expect([...links].sort()).toEqual(pages);
  });
});

describe("tableStorage", () => {
  const state = (id: string) => ({ id }) as never;

  it("reads nothing when storage is empty, invalid or not an array", () => {
    expect(readAllTableStates()).toEqual([]);
    localStorage.setItem(STATE_KEY, "{broken");
    expect(readAllTableStates()).toEqual([]);
    localStorage.setItem(STATE_KEY, '{"id":"x"}');
    expect(readAllTableStates()).toEqual([]);
  });

  it("reads one table by id", () => {
    localStorage.setItem(STATE_KEY, JSON.stringify([state("a"), state("b")]));
    expect(readTableState("b")).toEqual({ id: "b" });
    expect(readTableState("c")).toBeUndefined();
  });

  it("removes one table and keeps the rest", () => {
    localStorage.setItem(STATE_KEY, JSON.stringify([state("a"), state("b")]));
    removeTableState("a");
    expect(readAllTableStates()).toEqual([{ id: "b" }]);
  });

  it("removes every table and the version key", () => {
    localStorage.setItem(STATE_KEY, "[]");
    localStorage.setItem(VERSION_KEY, "5");
    removeAllTableStates();
    expect(localStorage.getItem(STATE_KEY)).toBeNull();
    expect(localStorage.getItem(VERSION_KEY)).toBeNull();
  });
});
