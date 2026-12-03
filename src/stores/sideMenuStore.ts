import { defineStore } from "pinia";
import { ref } from "vue";

export const useSideMenuStore = defineStore("sideMenuStore", () => {
  const menu = ref<{ title: string; to?: string }[]>([]);

  return {
    menu,
  };
});
