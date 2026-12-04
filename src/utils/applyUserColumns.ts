import type { UserColumns } from "@/types";

/**
 * Merges forced columns (`userOptions.columns`) into the current column state.
 * Unknown keys are dropped. Keys missing from a forced `sorted` keep their current relative order after the listed ones.
 */
export function applyUserColumns(current: UserColumns, user: UserColumns, headerKeys: string[]): UserColumns {
  const known = (keys: string[]) => keys.filter((key) => headerKeys.includes(key));

  const selected = user.selected ? known(user.selected) : current.selected;

  let sorted = current.sorted;
  if (user.sorted) {
    const listed = known(user.sorted);
    const rest = (current.sorted?.length ? current.sorted : headerKeys).filter((key) => !listed.includes(key));
    sorted = [...listed, ...rest];
  }

  return { selected, sorted };
}
