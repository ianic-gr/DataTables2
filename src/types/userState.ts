import type { Ref } from "vue";
import type { TablePageOptions } from "./table";

export interface UserColumns {
  selected?: string[];
  sorted?: string[];
}

export interface UserStoreOptions {
  state: Ref<TablePageOptions>;
  columns: Ref<UserColumns>;
}

export interface SetUserOptionsParams {
  state?: TablePageOptions | null;
  columns?: UserColumns | null;
}

export interface UserStateShell {
  storeOptions: UserStoreOptions;
  setUserOptions: (params: SetUserOptionsParams) => void;
}
