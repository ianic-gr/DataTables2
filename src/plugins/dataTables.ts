import type { PluginInstallOptions, PluginOptions } from "@/types";
import defu from "defu";
import { type App, defineAsyncComponent } from "vue";
export { useCellRendererFrameworks } from "../composables/useCellRendererFrameworks";

// Main DataTable Plugin
export default {
  install(app: App, options?: PluginInstallOptions) {
    app.provide(
      "datatablesPluginOptions",
      defu(options, <PluginOptions>{
        options: {
          color: "primary",
          fixedHeader: true,
          fixedFooter: true,
          showSelect: true,
        },
        header: {
          icons: {
            advancedFilters: "mdi-filter-variant",
            search: "mdi-magnify",
            columns: "mdi-view-column-outline",
            download: "mdi-tray-arrow-down",
            refresh: "mdi-refresh",
            options: "mdi-dots-vertical",
            print: "mdi-printer",
            close: "mdi-close",
            excel: "mdi-file-excel",
            csv: "mdi-file-delimited",
            pdf: "mdi-file-pdf-box",
            drag: "mdi-drag-vertical",
            eraser: "mdi-eraser-variant",
          },
        },
      }),
    );

    // Register the DataTable component globally
    app.component(
      "DataTable",
      defineAsyncComponent(() => import("../components/datatables/index.vue")),
    );
  },
};
