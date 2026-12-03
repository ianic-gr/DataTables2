import { useI18n } from "vue-i18n";
import { useExportExcel } from "@/composables/useExportExcel";
import { useExportCsv } from "@/composables/useExportCsv";
import { useExportPDF } from "@/composables/useExportPDF";
import type { MenuItem, PluginOptions, ResolvedTableProps } from "@/types";

export function useDownload() {
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;
  const table_props = inject<ResolvedTableProps>("table_props")!;

  const { t } = useI18n();
  const { exportExcel } = useExportExcel();
  const { exportCsv } = useExportCsv();
  const { exportPDF } = useExportPDF();

  const exportButtons = computed(() => (table_props.options.header || undefined)?.export?.buttons);

  const downloadItems = computed<MenuItem[]>(() => [
    {
      title: `${t("$datatables.export")} Excel`,
      onClick: exportExcel,
      prependIcon: datatablesPluginOptions.header.icons.excel,
      ...exportButtons.value,
    },
    {
      title: `${t("$datatables.export")} CSV`,
      onClick: exportCsv,
      prependIcon: datatablesPluginOptions.header.icons.csv,
      ...exportButtons.value,
    },
    {
      title: `${t("$datatables.export")} PDF`,
      onClick: exportPDF,
      prependIcon: datatablesPluginOptions.header.icons.pdf,
      ...exportButtons.value,
    },
  ]);

  return { downloadItems };
}
