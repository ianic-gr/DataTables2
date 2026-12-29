import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath, URL } from "node:url";
import Vue from "@vitejs/plugin-vue";
// Plugins
import AutoImport from "unplugin-auto-import/vite";
import Fonts from "unplugin-fonts/vite";
import Components from "unplugin-vue-components/vite";
// Utilities
import { defineConfig } from "vite";
import Layouts from "vite-plugin-vue-layouts-next";
import Vuetify, { transformAssetUrls } from "vite-plugin-vuetify";
import { VueRouterAutoImports } from "vue-router/unplugin";
import VueRouter from "vue-router/vite";

const { version } = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    VueRouter({
      dts: "src/typed-router.d.ts",
    }),
    Layouts(),
    AutoImport({
      imports: [
        "vue",
        VueRouterAutoImports,
        {
          pinia: ["defineStore", "storeToRefs"],
        },
      ],
      dts: "src/auto-imports.d.ts",
      eslintrc: {
        enabled: true,
      },
      vueTemplate: true,
    }),
    Components({
      dts: "src/components.d.ts",
      deep: true,
      directoryAsNamespace: true,
    }),
    Vue({
      template: { transformAssetUrls },
    }),
    Vuetify({
      autoImport: true,
      styles: {
        configFile: "src/styles/settings.scss",
      },
    }),
    Fonts({
      google: {
        families: [
          {
            name: "Roboto",
            styles: "wght@100;300;400;500;700;900",
          },
        ],
      },
    }),
  ],
  optimizeDeps: {
    exclude: ["vuetify", "vue-router"],
  },
  define: { "process.env": {}, "__APP_VERSION__": JSON.stringify(version) },
  resolve: {
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("src", import.meta.url)) },
      // Docs examples import the package by name, like a host app would.
      // Point those imports at the source instead of the built dist/.
      { find: /^@ianicdev\/datatables2$/, replacement: fileURLToPath(new URL("src/plugins/dataTables.ts", import.meta.url)) },
      { find: /^@ianicdev\/datatables2\/locale$/, replacement: fileURLToPath(new URL("lib/locale/index.js", import.meta.url)) },
    ],
    extensions: [".js", ".json", ".jsx", ".mjs", ".ts", ".tsx", ".vue"],
  },
  build: {
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(import.meta.dirname, "src/plugins/dataTables.ts"),
      formats: ["es", "cjs"],
      name: "DataTables2",
      fileName: (format) => `datatables.${format === "es" ? "js" : "cjs"}`,
    },
    rollupOptions: {
      external: (id) =>
        id === "vue"
        || id === "vuetify"
        || id.startsWith("vuetify/")
        || id === "pinia"
        || id === "vue-i18n"
        || id === "moment"
        || id === "@vueuse/core"
        || id === "defu"
        || id === "xlsx"
        || id === "jspdf"
        || id === "jspdf-autotable"
        || id === "lodash"
        || id === "export-to-csv"
        || id === "file-saver"
        || id === "print-js"
        || id === "sortablejs"
        || id === "@vueuse/integrations/useSortable"
        || id.startsWith("@vueuse/core/"),
      output: {
        globals: { vue: "Vue", vuetify: "Vuetify", pinia: "Pinia" },
      },
    },
  },
  server: {
    port: 3000,
  },
});
