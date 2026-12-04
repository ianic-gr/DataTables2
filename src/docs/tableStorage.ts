/**
 * docs/tableStorage.ts
 *
 * Read and clear the state the library persists in localStorage
 * (see src/composables/useDataState.ts for the writer).
 */

import type { TableState } from "@/types";

export const STATE_KEY = "datatables-state";
export const VERSION_KEY = "datatables-state-v";

export function readAllTableStates(): TableState[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STATE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readTableState(tableId: string): TableState | undefined {
  return readAllTableStates().find((table) => table.id === tableId);
}

/** Removes one table's saved state and keeps the others. */
export function removeTableState(tableId: string) {
  const states = readAllTableStates().filter((table) => table.id !== tableId);
  localStorage.setItem(STATE_KEY, JSON.stringify(states));
}

/** Removes the saved state of every table. */
export function removeAllTableStates() {
  localStorage.removeItem(STATE_KEY);
  localStorage.removeItem(VERSION_KEY);
}
