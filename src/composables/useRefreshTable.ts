import { useI18n } from "vue-i18n";
import type { BusEmits, MenuItem, PluginOptions, ResolvedTableProps } from "@/types";

export function useRefreshTable() {
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const busEmits = inject<BusEmits>("busEmits")!;

  const { t } = useI18n();

  const refreshTableItems = computed<MenuItem[]>(() => {
    return table_props.api
      ? [
          {
            title: `${t("$datatables.refresh")}`,
            onClick,
            prependIcon: datatablesPluginOptions.header.icons.refresh,
          },
        ]
      : [];
  });

  const onClick = () => {
    busEmits("refetchData");
  };

  return { refreshTableItems };
}
