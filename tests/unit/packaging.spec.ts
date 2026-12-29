import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const LIBRARY_DIRS = ["src/components/datatables", "src/composables", "src/utils"];

describe("package.json", () => {
  // A library listed only in devDependencies would be bundled into dist, where npm audit in the host app cannot see it
  it("lists every package the library imports as a dependency or peer", () => {
    const { dependencies, peerDependencies } = JSON.parse(readFileSync("package.json", "utf8"));
    const declared = new Set(Object.keys({ ...dependencies, ...peerDependencies }));

    const files = LIBRARY_DIRS.flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => /\.(?:ts|vue)$/.test(file)).map((file) => join(dir, file)),
    );
    const imported = files.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/(?:from |import |import\()"([^"]+)"/g)]
        .map((match) => match[1]!)
        .filter((id) => !/^(?:\.|@\/)/.test(id))
        .map((id) => id.split("/").slice(0, id.startsWith("@") ? 2 : 1).join("/")),
    );

    expect(imported).toContain("print-js");
    expect([...new Set(imported)].filter((name) => !declared.has(name))).toEqual([]);
  });
});
