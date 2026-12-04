/**
 * docs/debugFormat.ts
 *
 * Turns any value into readable JSON for the debug panel. Unlike JSON.stringify it
 * keeps functions and components visible and survives circular references.
 */

export function toDebugJson(value: unknown, space = 2): string {
  const seen = new WeakSet<object>();

  const json = JSON.stringify(
    value,
    (_key, val: unknown) => {
      if (typeof val === "function") {
        return `ƒ ${val.name || "anonymous"}()`;
      }

      if (val === undefined) {
        return "undefined";
      }

      if (val && typeof val === "object") {
        if (seen.has(val)) {
          return "[Circular]";
        }
        seen.add(val);

        // Vue components passed through options (markRaw)
        if ("__name" in val || "setup" in val || "render" in val) {
          const name = (val as { __name?: string; name?: string }).__name ?? (val as { name?: string }).name;
          return `<Component ${name ?? "anonymous"}>`;
        }
      }

      return val;
    },
    space,
  );

  return json ?? String(value);
}
