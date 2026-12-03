import type { SetUserOptionsParams, TablePageOptions, UserColumns, UserStateShell } from "@/types";
import { createSharedComposable } from "@vueuse/core";

export const useUserState = createSharedComposable(() => {
  const storeState = shallowRef<TablePageOptions>({});

  const storeColumns = shallowRef<UserColumns>({});

  const setUserOptions = ({
    state = null,
    columns = null,
  }: SetUserOptionsParams) => {
    if (state) {
      storeState.value = state;
    }

    if (columns) {
      storeColumns.value = columns;
    }
  };

  const shell: UserStateShell = {
    storeOptions: {
      state: storeState,
      columns: storeColumns,
    },
    setUserOptions,
  };

  return shell;
});
