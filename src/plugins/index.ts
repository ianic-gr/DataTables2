/**
 * plugins/index.ts
 *
 * Automatically included in `./src/main.ts`
 */

// Types
import type { App } from "vue";
import router from "../router";
import pinia from "../stores";
import dataTables from "./dataTables";
// Plugins
import vuetify from "./vuetify";

export function registerPlugins(app: App) {
  app.use(vuetify).use(dataTables).use(router).use(pinia);
}
