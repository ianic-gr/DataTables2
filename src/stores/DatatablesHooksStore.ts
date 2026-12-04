import type { HookFn } from "@/types";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useDatatablesHooksStore = defineStore("datatablesHooks", () => {
  const hooks = ref<Record<string, HookFn>>({});

  const registerHook = (key: string, method: HookFn) => {
    Object.assign(hooks.value, { [key]: method });
  };

  const triggerHook = (key: string, attrs?: unknown) => {
    if (Object.hasOwn(hooks.value, key)) {
      hooks.value[key]!(attrs);
    }
  };

  return {
    hooks,
    registerHook,
    triggerHook,
  };
});
