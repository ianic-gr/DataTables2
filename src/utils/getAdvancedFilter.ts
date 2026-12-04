import type { AdvancedFilter, DataItem, Header } from "@/types";

/** The column's filter config, or `undefined` when it has none or it is disabled. */
export function getAdvancedFilter<T extends DataItem>(header?: Header<T> | null): AdvancedFilter<T> | undefined {
  return header?.advancedFilter || undefined;
}
