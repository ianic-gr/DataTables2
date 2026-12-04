import type { MenuItem, PluginOptions } from "@/types";
import { useI18n } from "vue-i18n";

export function useColumns() {
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const { t } = useI18n();

  const columnsRef = ref<{ openDialog: () => void } | null>(null);

  const columnsItems = computed<MenuItem[]>(() => {
    return [
      {
        title: `${t("$datatables.columns")}`,
        onClick: columnsRef.value?.openDialog,
        prependIcon: datatablesPluginOptions.header.icons.columns,
      },
    ];
  });

  return { columnsItems, columnsRef };
}
