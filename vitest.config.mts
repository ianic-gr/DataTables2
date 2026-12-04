import { defineConfig } from "vitest/config";
import type { PluginOption } from "vite";
import viteConfig from "./vite.config.mts";

// Tests don't need styles. Vuetify's custom Sass settings (styles.configFile) emit
// virtual modules that Vitest cannot load, so its style plugin is left out here.
const plugins = (viteConfig.plugins as PluginOption[])
  .flat(Infinity as 1)
  .filter((plugin) => !(plugin && typeof plugin === "object" && "name" in plugin && plugin.name === "vuetify:styles"));

export default defineConfig({
  ...viteConfig,
  plugins,
  test: {
    environment: "jsdom",
    // Fixed time zone so date handling gives the same result on every machine
    env: { TZ: "UTC" },
    include: ["tests/**/*.spec.ts"],
    setupFiles: ["tests/setup.ts"],
    server: {
      deps: {
        // Vuetify imports CSS files that Node cannot load directly.
        inline: ["vuetify"],
      },
    },
    css: false,
  },
});
